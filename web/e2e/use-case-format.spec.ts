import { expect, test } from '@playwright/test';

for (const [path, format] of [
  ['/png-to-dxf/', 'DXF'],
  ['/png-to-eps/', 'EPS'],
  ['/jpg-to-dxf/', 'DXF'],
  ['/image-to-dxf/', 'DXF'],
  ['/png-to-svg/', 'SVG'],
]) {
  test(`${path} offers ${format} first`, async ({ page }) => {
    await page.goto(path);
    await page.getByRole('group', { name: 'Samples' }).getByRole('button').first().click();
    await expect(page.getByRole('link', { name: `Download ${format}` })).toBeVisible({ timeout: 30_000 });
  });
}
