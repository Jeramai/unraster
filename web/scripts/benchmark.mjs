import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gzipSync } from 'node:zlib';

export const IMAGES = [
  { id: 'logo', file: 'test/fixtures/shapes.png', crop: [150, 70, 200, 150] },
  { id: 'label', file: 'public/samples/label.jpg', crop: [20, 170, 200, 150] },
  { id: 'poster', file: 'public/samples/poster.jpg', crop: [300, 340, 200, 150] },
  { id: 'sketch', file: 'public/samples/sketch.jpg', crop: [130, 170, 200, 150] },
  { id: 'photo', file: 'public/samples/photo.jpg', crop: [330, 300, 200, 150] },
];

export const TOOLS = ['unraster', 'inkscape', 'vtracer'];

const ARITY = { m: 2, l: 2, h: 1, v: 1, c: 6, s: 4, q: 4, t: 2, a: 7, z: 0 };

export function pathStats(svg) {
  let shapes = 0;
  let nodes = 0;
  for (const [, d] of svg.matchAll(/\sd="([^"]*)"/g)) {
    for (const [, command, args] of d.matchAll(/([MmLlHhVvCcSsQqTtAaZz])([^MmLlHhVvCcSsQqTtAaZz]*)/g)) {
      const arity = ARITY[command.toLowerCase()];
      if (arity === 0) continue;
      const numbers = args.match(/-?(?:\d*\.\d+|\d+\.?)(?:e[-+]?\d+)?/gi) ?? [];
      if (command === 'M' || command === 'm') shapes += 1;
      nodes += Math.floor(numbers.length / arity);
    }
  }
  return { shapes, nodes };
}

const luma = (rgb, i) => 0.299 * rgb[i] + 0.587 * rgb[i + 1] + 0.114 * rgb[i + 2];

// Luminance SSIM over 8x8 windows; both buffers are packed RGB of the same size.
export function ssim(a, b, width, height) {
  const C1 = (0.01 * 255) ** 2;
  const C2 = (0.03 * 255) ** 2;
  let total = 0;
  let windows = 0;
  for (let y0 = 0; y0 + 8 <= height; y0 += 8) {
    for (let x0 = 0; x0 + 8 <= width; x0 += 8) {
      let sa = 0, sb = 0, saa = 0, sbb = 0, sab = 0;
      for (let y = y0; y < y0 + 8; y++) {
        for (let x = x0; x < x0 + 8; x++) {
          const i = (y * width + x) * 3;
          const va = luma(a, i);
          const vb = luma(b, i);
          sa += va; sb += vb; saa += va * va; sbb += vb * vb; sab += va * vb;
        }
      }
      const ma = sa / 64, mb = sb / 64;
      const va = saa / 64 - ma * ma, vb = sbb / 64 - mb * mb, cov = sab / 64 - ma * mb;
      total += ((2 * ma * mb + C1) * (2 * cov + C2)) / ((ma * ma + mb * mb + C1) * (va + vb + C2));
      windows += 1;
    }
  }
  return total / windows;
}

async function main() {
  const { default: sharp } = await import('sharp');
  const { initSync, vectorize } = await import('../src/wasm/engine.js');
  const web = new URL('../', import.meta.url);
  const at = (path) => fileURLToPath(new URL(path, web));
  initSync({ module: readFileSync(at('src/wasm/engine_bg.wasm')) });

  const work = mkdtempSync(join(tmpdir(), 'unraster-bench-'));
  const trace = {
    unraster: (input) => {
      const result = vectorize(readFileSync(input), input.split("/").pop(), () => {});
      const svg = new TextDecoder().decode(result.take('svg'));
      result.free();
      return svg;
    },
    inkscape: (input, output) => {
      const actions = 'select-all;object-trace:8,true,true,false,2,1,0.2;select-clear;select-by-element:image;delete-selection';
      execFileSync('inkscape', [input, `--actions=${actions};export-filename:${output};export-plain-svg;export-do`], { stdio: 'ignore' });
      return readFileSync(output, 'utf8');
    },
    vtracer: (input, output) => {
      execFileSync('vtracer', ['--input', input, '--output', output], { stdio: 'ignore' });
      return readFileSync(output, 'utf8');
    },
  };
  const version = (command, args) => execFileSync(command, args, { encoding: 'utf8' }).match(/\d+\.\d+\.\d+/)[0];
  const commit = execFileSync('git', ['rev-parse', '--short', 'HEAD'], { cwd: at('.'), encoding: 'utf8' }).trim();

  const raster = (input, width, height) =>
    sharp(input, { unlimited: true, density: 72 })
      .resize(width, height, { fit: 'fill' })
      .flatten({ background: '#ffffff' })
      .removeAlpha()
      .raw()
      .toBuffer();

  mkdirSync(at('public/benchmark'), { recursive: true });
  const images = [];
  for (const { id, file, crop } of IMAGES) {
    const input = at(file);
    const { width, height } = await sharp(input).metadata();
    const original = await raster(input, width, height);
    const [x, y, w, h] = crop;
    await sharp(input)
      .extract({ left: x, top: y, width: w, height: h })
      .resize(w * 2, h * 2, { kernel: 'nearest' })
      .webp({ quality: 82 })
      .toFile(at(`public/benchmark/${id}-original.webp`));

    const results = {};
    for (const tool of TOOLS) {
      const svg = trace[tool](input, join(work, `${id}-${tool}.svg`));
      const buffer = Buffer.from(svg);
      const traced = await raster(buffer, width, height);
      results[tool] = {
        bytes: buffer.length,
        gzipBytes: gzipSync(buffer).length,
        ...pathStats(svg),
        ssim: Number(ssim(original, traced, width, height).toFixed(3)),
      };
      await sharp(buffer, { unlimited: true, density: 144 })
        .resize(width * 2, height * 2, { fit: 'fill' })
        .flatten({ background: '#ffffff' })
        .extract({ left: x * 2, top: y * 2, width: w * 2, height: h * 2 })
        .webp({ quality: 82 })
        .toFile(at(`public/benchmark/${id}-${tool}.webp`));
    }
    images.push({ id, width, height, results });
    console.log(id, JSON.stringify(results));
  }
  rmSync(work, { recursive: true });

  const report = {
    date: new Date().toISOString().slice(0, 10),
    versions: { unraster: commit, inkscape: version('inkscape', ['--version']), vtracer: version('vtracer', ['--version']) },
    images,
  };
  writeFileSync(at('src/lib/benchmark.json'), `${JSON.stringify(report, null, 2)}\n`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) await main();
