import assert from 'node:assert/strict';
import { test } from 'node:test';
import { codeCheckoutUrl, isLicenseKey } from '../src/lib/pro.ts';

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
