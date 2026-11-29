import type { Format } from '@/lib/formats';
import type { UiKey } from '@/lib/i18n/ui/en';

export const POLAR_ORG_ID = '010ffa58-9f73-416a-a209-980316425f78';
export const PORTAL_URL = 'https://polar.sh/unraster/portal';

const DAY_PASS_URL = 'https://buy.polar.sh/polar_cl_3PWqyzwaoeMfKBLH4YpPkdTqLTfIsEYcEHSQp00F0am';
const LIFETIME_URL = 'https://buy.polar.sh/polar_cl_pG24Tsl2t1gnIAAAGfjAgzfAb6HX2EeWSeQr11OPPKb';

export type Launch = { price: string; code: string; ends: string };

export type Plan = { name: UiKey; price: string; per?: UiKey; deal?: UiKey; url: string; launch?: Launch };

export const DAY_PASS: Plan = { name: 'planDay', price: '$3', url: DAY_PASS_URL };

export const LIFETIME: Plan = {
  name: 'planLifetime',
  price: '$169',
  url: LIFETIME_URL,
  launch: { price: '$129', code: 'LAUNCH', ends: '2027-01-01T00:00:00+01:00' },
};

export const PLANS: readonly Plan[] = [
  {
    name: 'planYearly',
    price: '$59',
    per: 'perYear',
    deal: 'planSave',
    url: 'https://buy.polar.sh/polar_cl_ZvPwweTUIO3kxpf8bqTu3nazbqzvPrAMbxMMu2WFepN',
  },
  LIFETIME,
  { name: 'planMonthly', price: '$7', per: 'perMonth', url: 'https://buy.polar.sh/polar_cl_SjefswqSoP52Xi5U2DozYlVR8FBVeMS0OiVPq1qMLOH' },
  DAY_PASS,
];

export function launchActive(plan: Plan, now: number) {
  return plan.launch !== undefined && now < Date.parse(plan.launch.ends);
}

function withCode(checkout: string, code: string) {
  const url = new URL(checkout);
  url.searchParams.set('discount_code', code);
  return url.href;
}

export function planCheckoutUrl(plan: Plan, launch: boolean) {
  return launch && plan.launch ? withCode(plan.url, plan.launch.code) : plan.url;
}

// Polar license keys have four or more dash-separated groups; discount codes do not.
export function isLicenseKey(input: string) {
  return input.split('-').length >= 4;
}

export function codeCheckoutUrl(code: string) {
  return withCode(DAY_PASS_URL, code);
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
