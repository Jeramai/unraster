import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { precacheEntries, withPrecache } from '../scripts/sw.mjs';

test('maps pages to their folder URL and skips crawler, share and hidden files', () => {
  const files = ['index.html', 'terms/index.html', '_next/static/a.js', 'sw.js', 'robots.txt', 'opengraph-image.png', '.well-known/x.txt', 'samples/.DS_Store'];
  assert.deepEqual(precacheEntries(files), ['', '_next/static/a.js', 'terms/']);
});

test('fills the version and the list into the shipped worker', () => {
  const source = readFileSync(new URL('../public/sw.js', import.meta.url), 'utf8');
  const filled = withPrecache(source, ['', 'terms/'], 'abc123');
  assert.match(filled, /const VERSION = 'abc123';/);
  assert.match(filled, /const PRECACHE = \["","terms\/"\];/);
});

test('fails the build when the worker loses a marker line', () => {
  assert.throws(() => withPrecache('const PRECACHE = [];', [], 'x'), /VERSION or PRECACHE/);
});
