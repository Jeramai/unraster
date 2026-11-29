import assert from 'node:assert/strict';
import { test } from 'node:test';
import { es as esContent } from '../src/lib/i18n/content/es.ts';
import { fr as frContent } from '../src/lib/i18n/content/fr.ts';
import { ja as jaContent } from '../src/lib/i18n/content/ja.ts';
import { pt as ptContent } from '../src/lib/i18n/content/pt.ts';
import { PILOT_SLUGS } from '../src/lib/i18n/content/types.ts';
import { en } from '../src/lib/i18n/ui/en.ts';
import { es } from '../src/lib/i18n/ui/es.ts';
import { fr } from '../src/lib/i18n/ui/fr.ts';
import { ja } from '../src/lib/i18n/ui/ja.ts';
import { pt } from '../src/lib/i18n/ui/pt.ts';

const CONTENT = { es: esContent, pt: ptContent, fr: frContent, ja: jaContent };

test('every locale has each pilot page at a unique URL-safe path', () => {
  for (const [locale, { pages }] of Object.entries(CONTENT)) {
    assert.deepEqual(Object.keys(pages).sort(), [...PILOT_SLUGS].sort(), locale);
    const paths = PILOT_SLUGS.map((slug) => pages[slug].path);
    assert.equal(new Set(paths).size, paths.length, `${locale} repeats a path`);
    for (const path of paths) assert.match(path, /^[a-z0-9]+(-[a-z0-9]+)*$/, `${locale}/${path}`);
  }
});

test('every UI dictionary has the English keys and placeholders', () => {
  const placeholders = (text) => [...text.matchAll(/\{\w+\}/g)].map(([match]) => match).sort();
  for (const [locale, ui] of Object.entries({ es, pt, fr, ja })) {
    assert.deepEqual(Object.keys(ui).sort(), Object.keys(en).sort(), locale);
    for (const key of Object.keys(en)) assert.deepEqual(placeholders(ui[key]), placeholders(en[key]), `${locale}.${key}`);
  }
});
