import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { chromium } from '@playwright/test';
import { initSync, vectorize } from '../src/wasm/engine.js';

const EXAMPLES = {
  'png-to-svg': { sample: 'label', crop: [180, 10, 320, 240] },
  'jpg-to-svg': { sample: 'poster', crop: [300, 340, 300, 225] },
  'webp-to-svg': { sample: 'label', crop: [560, 300, 320, 240] },
  'image-to-svg': { sample: 'poster', crop: [450, 180, 320, 240] },
  'photo-to-vector': { sample: 'photo', crop: [330, 300, 400, 300] },
  'image-to-svg-for-cricut': { sample: 'poster', crop: [90, 925, 400, 300] },
  'sketch-to-vector': { sample: 'sketch', crop: [130, 170, 200, 150] },
  'logo-to-vector': { sample: 'label', crop: [20, 170, 200, 150] },
  'png-to-dxf': { sample: 'poster', crop: [215, 300, 560, 420], outline: true },
  'jpg-to-dxf': { sample: 'poster', crop: [470, 925, 400, 300], outline: true },
  'image-to-dxf': { sample: 'label', crop: [20, 150, 240, 180], outline: true },
  'png-to-eps': { sample: 'label', crop: [200, 280, 280, 210] },
  'image-trace': { sample: 'poster', crop: [380, 630, 440, 330] },
  'illustrator-image-trace-alternative': { sample: 'label', crop: [300, 120, 320, 240] },
  'inkscape-trace-bitmap-alternative': { sample: 'sketch', crop: [80, 50, 280, 210] },
  'logo-to-svg': { sample: 'label', crop: [5, 160, 230, 172] },
  'vectorize-image': { sample: 'poster', crop: [240, 330, 480, 360] },
  'vector-magic-alternative': { sample: 'label', crop: [620, 150, 320, 240] },
  'vectorizer-ai-alternative': { sample: 'label', crop: [430, 300, 520, 390] },
  'svg-converter-app': { sample: 'poster', crop: [100, 975, 340, 255] },
  'vectorize-without-subscription': { sample: 'label', crop: [480, 290, 400, 300] },
};

const WIDTH = 1120;
const HEIGHT = 840;
const SMALL = 720;
const OUTLINE = '<style>path{fill:none;stroke:#0a0a0a;stroke-width:1.5px;vector-effect:non-scaling-stroke}</style>';

const web = new URL('../', import.meta.url);
initSync({ module: readFileSync(new URL('src/wasm/engine_bg.wasm', web)) });

const sources = {};
for (const sample of new Set(Object.values(EXAMPLES).map(({ sample }) => sample))) {
  const jpg = readFileSync(new URL(`public/samples/${sample}.jpg`, web));
  const result = vectorize(jpg, `${sample}.jpg`, () => {});
  sources[sample] = { jpg: `data:image/jpeg;base64,${jpg.toString('base64')}`, svg: new TextDecoder().decode(result.take('svg')) };
  result.free();
}

const browser = await chromium.launch();
const page = await browser.newPage();
mkdirSync(new URL('public/examples/', web), { recursive: true });

for (const [slug, { sample, crop, outline = false }] of Object.entries(EXAMPLES)) {
  const [x, y, w, h] = crop;
  const svg = sources[sample].svg
    .replace(/width="[^"]*" height="[^"]*" viewBox="[^"]*"/, `width="${WIDTH}" height="${HEIGHT}" viewBox="${x} ${y} ${w} ${h}" preserveAspectRatio="xMidYMid slice"`)
    .replace(/(<svg[^>]*>)/, outline ? `$1${OUTLINE}` : '$1');
  const webp = await page.evaluate(
    async ({ jpg, svg, crop, width, height, smallWidth }) => {
      const load = (src) =>
        new Promise((resolve, reject) => {
          const image = new Image();
          image.onload = () => resolve(image);
          image.onerror = reject;
          image.src = src;
        });
      const raster = await load(jpg);
      const vector = await load(URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' })));
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(raster, ...crop, 0, 0, width, height);
      ctx.save();
      ctx.beginPath();
      ctx.rect(width / 2, 0, width / 2, height);
      ctx.clip();
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, width, height);
      ctx.drawImage(vector, 0, 0, width, height);
      ctx.restore();
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(width / 2 - 2, 0, 4, height);
      const small = document.createElement('canvas');
      small.width = smallWidth;
      small.height = Math.round((height * smallWidth) / width);
      const smallCtx = small.getContext('2d');
      smallCtx.imageSmoothingQuality = 'high';
      smallCtx.drawImage(canvas, 0, 0, small.width, small.height);
      return [canvas.toDataURL('image/webp', 0.8), small.toDataURL('image/webp', 0.8)];
    },
    { jpg: sources[sample].jpg, svg, crop, width: WIDTH, height: HEIGHT, smallWidth: SMALL },
  );
  const write = (name, url) => writeFileSync(new URL(`public/examples/${name}.webp`, web), Buffer.from(url.split(',')[1], 'base64'));
  write(slug, webp[0]);
  write(`${slug}-${SMALL}`, webp[1]);
}

await browser.close();
