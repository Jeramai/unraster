import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { test } from 'node:test';

const web = new URL('../', import.meta.url);
const slugs = readdirSync(new URL('src/app/', web), { withFileTypes: true })
  .filter((entry) => entry.isDirectory() && existsSync(new URL(`src/app/${entry.name}/page.tsx`, web)))
  .map((entry) => readFileSync(new URL(`src/app/${entry.name}/page.tsx`, web), 'utf8').match(/metadataForUseCase\('([^']+)'\)/)?.[1])
  .filter(Boolean);

test('every use case page has a generated example image', () => {
  const script = readFileSync(new URL('scripts/examples.mjs', web), 'utf8');
  assert.ok(slugs.length > 0);
  for (const slug of slugs) {
    assert.ok(script.includes(`'${slug}':`), `scripts/examples.mjs lacks ${slug}`);
    for (const file of [slug, `${slug}-720`]) {
      assert.ok(existsSync(new URL(`public/examples/${file}.webp`, web)), `run bun run examples for ${file}`);
    }
  }
});
