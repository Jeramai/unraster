import type { Format } from '@/lib/formats';

export const POLAR_ORG_ID = '010ffa58-9f73-416a-a209-980316425f78';
export const PORTAL_URL = 'https://polar.sh/unraster/portal';

const DAY_PASS_URL = 'https://buy.polar.sh/polar_cl_3PWqyzwaoeMfKBLH4YpPkdTqLTfIsEYcEHSQp00F0am';

export type Plan = { name: string; price: string; deal?: string; url: string };

export const DAY_PASS: Plan = { name: 'Day pass', price: '$3', url: DAY_PASS_URL };

export const PLANS: readonly Plan[] = [
  {
    name: 'Yearly',
    price: '$59/yr',
    deal: 'Save 30%',
    url: 'https://buy.polar.sh/polar_cl_ZvPwweTUIO3kxpf8bqTu3nazbqzvPrAMbxMMu2WFepN',
  },
  { name: 'Monthly', price: '$7/mo', url: 'https://buy.polar.sh/polar_cl_SjefswqSoP52Xi5U2DozYlVR8FBVeMS0OiVPq1qMLOH' },
  DAY_PASS,
];

// Polar license keys have four or more dash-separated groups; discount codes do not.
export function isLicenseKey(input: string) {
  return input.split('-').length >= 4;
}

export function codeCheckoutUrl(code: string) {
  const url = new URL(DAY_PASS_URL);
  url.searchParams.set('discount_code', code);
  return url.href;
}

export const PRO_FORMATS: readonly Format[] = ['eps', 'dxf'];
export const FREE_MAX_PIXELS = 1_500_000;

export type LockReason = 'format' | 'size' | 'bulk';

export function lockReason(format: Format, width: number, height: number, pro: boolean): LockReason | null {
  if (pro) return null;
  if (width * height > FREE_MAX_PIXELS) return 'size';
  if (PRO_FORMATS.includes(format)) return 'format';
  return null;
}

export function isProFormat(format: Format) {
  return PRO_FORMATS.includes(format);
}
