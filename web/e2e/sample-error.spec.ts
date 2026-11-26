import { expect, test } from '@playwright/test';

test.use({ serviceWorkers: 'block' });

test('a failed sample request shows an error', async ({ page }) => {
  await page.route('**/samples/label.jpg', (route) => route.fulfill({ status: 404, body: 'Not found' }));
  await page.goto('/');
  await page.getByRole('group', { name: 'Samples' }).getByRole('button').nth(1).click();
  await expect(page.getByText('Could not load the sample. Try again.')).toBeVisible();
});
