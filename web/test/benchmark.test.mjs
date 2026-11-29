import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import { IMAGES, pathStats, ssim, TOOLS } from '../scripts/benchmark.mjs';

const report = JSON.parse(readFileSync(new URL('../src/lib/benchmark.json', import.meta.url), 'utf8'));

test('the report covers every benchmark image and tool', () => {
  assert.deepEqual(report.images.map(({ id }) => id), IMAGES.map(({ id }) => id));
  for (const { id, results } of report.images) {
    assert.deepEqual(Object.keys(results), TOOLS, id);
    for (const [tool, result] of Object.entries(results)) {
      for (const metric of ['bytes', 'gzipBytes', 'shapes', 'nodes', 'ssim']) {
        assert.equal(typeof result[metric], 'number', `${id}.${tool}.${metric}`);
      }
    }
  }
});

test('the crop folder holds exactly the crops the page shows', () => {
  const expected = IMAGES.flatMap(({ id }) => ['original', ...TOOLS].map((tool) => `${id}-${tool}.webp`)).sort();
  assert.deepEqual(readdirSync(new URL('../public/benchmark/', import.meta.url)).sort(), expected);
});

test('counts shapes and nodes across commands and repeated arguments', () => {
  const svg = '<path d="M0 0L10 0 10 10Z"/><path d="m5 5c1 1 2 2 3 3 4 4 5 5 6 6h2v-1.5e1z"/>';
  assert.deepEqual(pathStats(svg), { shapes: 2, nodes: 8 });
});

test('scores an identical image 1 and a changed image lower', () => {
  const size = 16;
  const image = Buffer.alloc(size * size * 3);
  for (let i = 0; i < image.length; i++) image[i] = (i * 37) % 256;
  const inverted = Buffer.from(image.map((value) => 255 - value));
  assert.equal(ssim(image, image, size, size), 1);
  assert.ok(ssim(image, inverted, size, size) < 0.5);
});
