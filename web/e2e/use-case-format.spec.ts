import { expect, test } from '@playwright/test';
import { UI } from '../src/lib/i18n/ui';
import { fill } from '../src/lib/i18n/fill';

for (const [path, format, language] of [
  ['/png-to-dxf/', 'DXF', 'en'],
  ['/png-to-eps/', 'EPS', 'en'],
  ['/jpg-to-dxf/', 'DXF', 'en'],
  ['/image-to-dxf/', 'DXF', 'en'],
  ['/png-to-svg/', 'SVG', 'en'],
  ['/es/png-a-dxf/', 'DXF', 'es'],
  ['/pt/png-para-dxf/', 'DXF', 'pt'],
  ['/fr/png-en-dxf/', 'DXF', 'fr'],
  ['/ja/png-to-dxf/', 'DXF', 'ja'],
] as const) {
  test(`${path} offers ${format} first`, async ({ page }) => {
    const ui = UI[language];
    await page.goto(path);
    await page.getByRole('group', { name: ui.samples }).getByRole('button').first().click();
    await expect(page.getByRole('link', { name: fill(ui.download, { format }) })).toBeVisible({ timeout: 30_000 });
  });
}
