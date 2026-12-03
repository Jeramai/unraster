import { expect, test } from '@playwright/test';
import { sitemapPaths } from './pages';

for (const path of sitemapPaths()) {
  test(`links only to slash-terminated pages from the ${path} payload`, async ({ request }) => {
    const payload = await (await request.get(`${path}index.txt`)).text();
    const hrefs = [...payload.matchAll(/"href":"(\/[^"]*)"/g)].map(([, href]) => href).filter((href) => !/\.[a-z0-9]+$/i.test(href));
    expect(hrefs.length).toBeGreaterThan(0);
    expect(hrefs.filter((href) => !href.endsWith('/'))).toEqual([]);
  });
}
