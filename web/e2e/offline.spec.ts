import { expect, test } from '@playwright/test';

test('the converter works offline after the first visit', async ({ page, context }) => {
  await page.goto('/');
  const ready = () => page.evaluate(async () => Boolean(navigator.serviceWorker.controller && (await caches.match('/privacy/'))));
  await expect.poll(ready, { timeout: 30_000 }).toBe(true);
  await context.setOffline(true);
  await page.reload();
  await page.getByRole('group', { name: 'Samples' }).getByRole('button').first().click();
  await expect(page.getByRole('link', { name: 'Download SVG' })).toBeVisible({ timeout: 60_000 });
  await page.goto('/privacy/');
  await expect(page.getByRole('heading', { level: 1, name: 'Privacy' })).toBeVisible();
});
