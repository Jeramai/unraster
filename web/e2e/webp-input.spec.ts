import { expect, test } from '@playwright/test';

for (const file of ['label.webp', 'shapes.webp']) {
  test(`converts ${file}`, async ({ page }) => {
    await page.goto('/webp-to-svg/');
    await page.getByLabel('Upload image').setInputFiles(`e2e/fixtures/${file}`);
    await expect(page.getByRole('link', { name: 'Download SVG' })).toBeVisible({ timeout: 30_000 });
  });
}
