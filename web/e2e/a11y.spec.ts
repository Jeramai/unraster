import { expect, test } from '@playwright/test';
import { expectAccessible, expectFitsScreen, sitemapPaths } from './pages';

for (const path of [...sitemapPaths(), '/404.html']) {
  test(`${path} is accessible and fits the screen`, async ({ page }) => {
    await page.goto(path);
    await expectAccessible(page);
    await expectFitsScreen(page);
  });
}

test('the result view is accessible and fits the screen', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('group', { name: 'Samples' }).getByRole('button').first().click();
  await expect(page.getByRole('link', { name: 'Download SVG' })).toBeVisible({ timeout: 60_000 });
  await expectAccessible(page);
  await expectFitsScreen(page);
});

test('the bulk view is accessible and fits the screen', async ({ page }) => {
  await page.goto('/');
  await page.getByLabel('Upload image').setInputFiles(['public/samples/label.jpg', 'public/samples/sketch.jpg']);
  await expect(page.getByRole('status').filter({ hasText: '2 of 2 images converted.' })).toBeAttached({ timeout: 90_000 });
  await expectAccessible(page);
  await expectFitsScreen(page);
});

test('the Pro dialog is accessible and fits the screen', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Pro', exact: true }).click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await expectAccessible(page);
  await expectFitsScreen(page);
});

test('the Spanish result view is accessible and fits the screen', async ({ page }) => {
  await page.goto('/es/');
  await page.getByRole('group', { name: 'Ejemplos' }).getByRole('button').first().click();
  await expect(page.getByRole('link', { name: 'Descargar SVG' })).toBeVisible({ timeout: 60_000 });
  await expectAccessible(page);
  await expectFitsScreen(page);
});

test('the Spanish Pro dialog is accessible and fits the screen', async ({ page }) => {
  await page.goto('/es/');
  await page.getByRole('button', { name: 'Pro', exact: true }).click();
  await expect(page.getByRole('dialog')).toContainText('Pase de un día');
  await expectAccessible(page);
  await expectFitsScreen(page);
});
