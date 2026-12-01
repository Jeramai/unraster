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
  { id: 'photo', file: 'public/samples/photo.jpg', crop: [330, 300, 200, 150], ernie: { temperature: 0.6, seed: 1 } },
];

export const TOOLS = ['unraster', 'inkscape', 'vtracer', 'ernie'];

const ERNIE_DEMO = 'https://baidu-unlimited-svg.hf.space/api/generate';
const ERNIE_SIDE = 2048;
// Baidu's README advises temperature 0.5 to 0.8 for photos; greedy decoding runs out of tokens on them.

// ERNIE draws in a square canvas with the image padded to its centre; frame the SVG on the image alone.
export function frameToSource(svg, width, height) {
  const root = svg.match(/<svg\b[^>]*>/)[0];
  const [minX, minY, side, sideY] = root.match(/viewBox="([^"]*)"/)[1].trim().split(/[\s,]+/).map(Number);
  if (minX !== 0 || minY !== 0 || side !== sideY) throw new Error(`Unexpected ERNIE viewBox: ${root}`);
  const ratio = Math.min(ERNIE_SIDE / width, ERNIE_SIDE / height);
  const fitWidth = Math.round(width * ratio);
  const fitHeight = Math.round(height * ratio);
  const box = [(ERNIE_SIDE - fitWidth) / 2, (ERNIE_SIDE - fitHeight) / 2, fitWidth, fitHeight]
    .map((value, index) => Number(((index < 2 ? Math.round(value) : value) * (side / ERNIE_SIDE)).toFixed(3)))
    .join(' ');
  const framed = root
    .replace(/\s(?:width|height|viewBox)="[^"]*"/g, '')
    .replace(/^<svg/, `<svg width="${width}" height="${height}" viewBox="${box}"`);
  return svg.replace(root, framed);
}

// Returns null when the model reaches its output limit before it closes the SVG.
export function ernieSvg(stream) {
  const events = stream.split('\n').filter(Boolean).map((line) => JSON.parse(line));
  const failure = events.find((event) => event.error);
  if (failure) throw new Error(`ERNIE demo: ${failure.error}`);
  const finish = events.find((event) => event.finish)?.finish;
  if (finish === 'length') return null;
  const svg = events.map((event) => event.text ?? '').join('').match(/<svg\b[\s\S]*?<\/svg>/)?.[0];
  if (!svg) throw new Error(`ERNIE demo: no SVG, finish reason ${finish}`);
  return svg;
}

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
    ernie: async (input, output, width, height, sampling = {}) => {
      const form = new FormData();
      form.append('image', new Blob([readFileSync(input)]), input.split('/').pop());
      form.append('resolution', String(ERNIE_SIDE));
      for (const [key, value] of Object.entries(sampling)) form.append(key, String(value));
      const response = await fetch(ERNIE_DEMO, { method: 'POST', body: form });
      if (!response.ok) throw new Error(`ERNIE demo: HTTP ${response.status}`);
      const svg = ernieSvg(await response.text());
      return svg && frameToSource(svg, width, height);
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
  for (const { id, file, crop, ernie } of IMAGES) {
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
      const svg = await trace[tool](input, join(work, `${id}-${tool}.svg`), width, height, ernie);
      if (svg === null) {
        results[tool] = null;
        continue;
      }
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
