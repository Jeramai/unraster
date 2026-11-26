import assert from 'node:assert/strict';
import { test } from 'node:test';
import { engineName, isWebp } from '../src/lib/webp.ts';

const chunk = (kind, size) => {
  const bytes = new Uint8Array(8 + size + (size % 2));
  bytes.set(new TextEncoder().encode(kind));
  new DataView(bytes.buffer).setUint32(4, size, true);
  return bytes;
};

const webp = (...chunks) => {
  const body = chunks.reduce((all, part) => new Uint8Array([...all, ...part]), new Uint8Array());
  return new Uint8Array([...new TextEncoder().encode('RIFF'), 0, 0, 0, 0, ...new TextEncoder().encode('WEBP'), ...body]);
};

test('detects WebP by its RIFF header', () => {
  assert.equal(isWebp(webp(chunk('VP8 ', 4))), true);
  assert.equal(isWebp(new Uint8Array([0x89, 0x50, 0x4e, 0x47, ...new Uint8Array(12)])), false);
  assert.equal(isWebp(new TextEncoder().encode('RIFF\0\0\0\0WAVEfmt ')), false);
});

test('names lossless WebP as PNG and lossy WebP as JPEG', () => {
  assert.equal(engineName(webp(chunk('VP8L', 5)), 'logo.webp'), 'logo.png');
  assert.equal(engineName(webp(chunk('VP8 ', 4)), 'photo.webp'), 'photo.jpeg');
});

test('reads past the extended header to the image chunk', () => {
  assert.equal(engineName(webp(chunk('VP8X', 10), chunk('ICCP', 3), chunk('VP8L', 4)), 'a.b.webp'), 'a.b.png');
  assert.equal(engineName(webp(chunk('VP8X', 10), chunk('ALPH', 7), chunk('VP8 ', 4)), 'icon'), 'icon.jpeg');
});
