import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { initSync, vectorize } from '../src/wasm/engine.js';
import { overallProgress } from '../src/lib/progress.ts';

initSync({ module: readFileSync(new URL('../src/wasm/engine_bg.wasm', import.meta.url)) });
const shapes = readFileSync(new URL('fixtures/shapes.png', import.meta.url));

test('vectorizes an image into every vector format with rising progress', () => {
  const progress = overallProgress();
  const percents = [];
  const result = vectorize(shapes, 'shapes.png', (stage, percent) => {
    const event = progress(stage, percent);
    if (event) percents.push(event.percent);
  });
  const text = (format) => new TextDecoder().decode(result.take(format));

  assert.ok(result.width > 0 && result.height > 0);
  assert.match(text('svg'), /<svg[\s\S]*<path/);
  assert.match(text('pdf'), /^%PDF-/);
  assert.match(text('eps'), /^%!PS-Adobe[\s\S]*%%CreationDate: \w{3} \w{3} [ \d]\d \d\d:\d\d:\d\d \d{4}\r\n/);
  assert.match(text('dxf'), /SECTION/);
  assert.ok(percents.length > 3);
  assert.deepEqual(percents, [...percents].sort((a, b) => a - b));
  result.free();
});

test('rejects bytes that are not an image', () => {
  assert.throws(() => vectorize(new TextEncoder().encode('not an image'), 'x.png', () => {}), /unsupported_image/);
});

test('overall progress skips the palette stage when the engine does not run it', () => {
  const progress = overallProgress();
  assert.deepEqual(progress('segmentation', 50), { stage: 'segmentation', percent: 16 });
  assert.deepEqual(progress('fitting', 100), { stage: 'fitting', percent: 100 });
  assert.equal(progress('fitting', 90), null);
});
