import assert from 'node:assert/strict';
import { test } from 'node:test';
import { codeCheckoutUrl, isLicenseKey, launchActive, LIFETIME, planCheckoutUrl } from '../src/lib/pro.ts';

test('tells license keys from discount codes', () => {
  assert.equal(isLicenseKey('UNRASTER-AB12-CD34-EF56'), true);
  assert.equal(isLicenseKey('3F2A1B4C-9D8E-4F7A-B6C5-1E2D3F4A5B6C'), true);
  assert.equal(isLicenseKey('PRODAY'), false);
  assert.equal(isLicenseKey('PRO-WEEK'), false);
});

test('puts the code on the day pass checkout', () => {
  const url = new URL(codeCheckoutUrl('PRO WEEK&x'));
  assert.equal(url.origin + url.pathname, 'https://buy.polar.sh/polar_cl_3PWqyzwaoeMfKBLH4YpPkdTqLTfIsEYcEHSQp00F0am');
  assert.equal(url.searchParams.get('discount_code'), 'PRO WEEK&x');
});

test('offers the lifetime launch price until the end date', () => {
  const ends = Date.parse(LIFETIME.launch.ends);
  assert.equal(launchActive(LIFETIME, ends - 1), true);
  assert.equal(launchActive(LIFETIME, ends), false);
  assert.equal(launchActive({ name: 'planMonthly', price: '$7', per: 'perMonth', url: 'https://buy.polar.sh/x' }, 0), false);
});

test('adds the launch code to the lifetime checkout only during the launch', () => {
  const plan = { ...LIFETIME, url: 'https://buy.polar.sh/lifetime' };
  assert.equal(new URL(planCheckoutUrl(plan, true)).searchParams.get('discount_code'), 'LAUNCH');
  assert.equal(planCheckoutUrl(plan, false), 'https://buy.polar.sh/lifetime');
});
