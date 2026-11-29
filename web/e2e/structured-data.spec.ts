import { expect, test } from '@playwright/test';

const HOMES = [
  ['/', 'en'],
  ['/es/', 'es'],
  ['/pt/', 'pt-BR'],
  ['/fr/', 'fr'],
  ['/ja/', 'ja'],
] as const;

for (const [path, lang] of HOMES) {
  test(`describes the app with its prices on ${path}`, async ({ page }) => {
    await page.goto(path);
    const app = JSON.parse((await page.locator('script[type="application/ld+json"]').textContent()) ?? '');
    expect(app['@type']).toBe('WebApplication');
    expect(app.inLanguage).toBe(lang);
    expect(new URL(app.url).pathname).toBe(path);
    expect(app.offers.map(({ price }: { price: string }) => price)).toEqual(['0', '59', '169', '7', '3']);
  });
}
