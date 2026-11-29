import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import { findKey, sitemapUrls, submission } from '../scripts/indexnow.mjs';

const PUBLIC = new URL('../public/', import.meta.url);

test('the public folder holds one key file that contains its own key', () => {
  const key = findKey(readdirSync(PUBLIC));
  assert.equal(readFileSync(new URL(`${key}.txt`, PUBLIC), 'utf8'), key);
});

test('refuses a missing or second key file', () => {
  const key = 'a'.repeat(32);
  assert.throws(() => findKey(['robots.txt']), /found 0/);
  assert.throws(() => findKey([`${key}.txt`, `${'b'.repeat(32)}.txt`]), /found 2/);
  assert.equal(findKey([`${key}.txt`, 'third-party-notices.txt']), key);
});

test('reads unescaped page URLs from the sitemap and skips language alternates', () => {
  const xml =
    '<url><loc>https://unraster.app/</loc><xhtml:link rel="alternate" hreflang="es" href="https://unraster.app/es/"/></url>' +
    '<url><loc>https://unraster.app/es/</loc></url><url><loc>https://unraster.app/a?x=1&amp;y=2</loc></url>';
  assert.deepEqual(sitemapUrls(xml), ['https://unraster.app/', 'https://unraster.app/es/', 'https://unraster.app/a?x=1&y=2']);
});

test('places the key under the base path of a project site', () => {
  const key = 'c'.repeat(32);
  assert.deepEqual(submission('https://jeramai.github.io/unraster', key, ['https://jeramai.github.io/unraster/']), {
    host: 'jeramai.github.io',
    key,
    keyLocation: `https://jeramai.github.io/unraster/${key}.txt`,
    urlList: ['https://jeramai.github.io/unraster/'],
  });
});
