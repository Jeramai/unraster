import { expect, test } from '@playwright/test';

test('a code in the Pro dialog opens the day pass checkout with the code', async ({ page, context }) => {
  await context.route('https://buy.polar.sh/**', (route) => route.abort());
  const checkout = context.waitForEvent('request', (request) => request.url().startsWith('https://buy.polar.sh/'));
  await page.goto('/');
  await page.getByRole('button', { name: 'Pro', exact: true }).click();
  await page.getByLabel('License key or code').fill('PRODAY');
  await page.getByRole('button', { name: 'Activate' }).click();
  const url = new URL((await checkout).url());
  expect(url.searchParams.get('discount_code')).toBe('PRODAY');
  await expect(page.getByRole('dialog').getByRole('alert')).toHaveCount(0);
});
