import { expect, test } from '@playwright/test';

test.use({ serviceWorkers: 'block' });

test('a sample image downloads as DXF without Pro', async ({ page }) => {
  await page.goto('/png-to-dxf/');
  await page.getByRole('group', { name: 'Samples' }).getByRole('button').nth(1).click();
  const link = page.getByRole('link', { name: 'Download DXF' });
  await expect(link).toBeVisible({ timeout: 30_000 });
  const download = page.waitForEvent('download');
  await link.click();
  expect((await download).suggestedFilename()).toBe('label.dxf');
  await expect(page.getByRole('dialog')).toHaveCount(0);
});

test('an uploaded image still needs Pro for DXF', async ({ page }) => {
  await page.goto('/png-to-dxf/');
  await page.getByLabel('Upload image').setInputFiles('e2e/fixtures/label.webp');
  await page.getByRole('link', { name: 'Download DXF' }).click({ timeout: 30_000 });
  await expect(page.getByRole('dialog', { name: 'Unraster Pro' })).toBeVisible();
});
