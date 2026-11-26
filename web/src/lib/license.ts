import { POLAR_ORG_ID } from '@/lib/pro';

const KEYS_URL = 'https://api.polar.sh/v1/customer-portal/license-keys/';
const VALIDATE_URL = `${KEYS_URL}validate`;
const CLAIM_TRIES = 6;
const CLAIM_DELAY_MS = 2000;
export const RECHECK_MS = 24 * 60 * 60 * 1000;

export type License = {
  key: string;
  expiresAt: string | null;
  checkedAt: number;
};

export type LicenseError = 'invalid' | 'expired' | 'network';

export type ValidateResult = { ok: true; license: License } | { ok: false; error: LicenseError };

export function isActive(license: License | null, now = Date.now()) {
  return license !== null && (license.expiresAt === null || Date.parse(license.expiresAt) > now);
}

export async function validateLicense(key: string): Promise<ValidateResult> {
  try {
    const response = await fetch(VALIDATE_URL, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ key, organization_id: POLAR_ORG_ID }),
    });
    if (response.status === 404 || response.status === 422) return { ok: false, error: 'invalid' };
    if (!response.ok) return { ok: false, error: 'network' };
    const data = (await response.json()) as { status?: string; expires_at?: string | null };
    if (data.status !== 'granted') return { ok: false, error: 'invalid' };
    const license = { key, expiresAt: data.expires_at ?? null, checkedAt: Date.now() };
    return isActive(license) ? { ok: true, license } : { ok: false, error: 'expired' };
  } catch {
    return { ok: false, error: 'network' };
  }
}

type PortalKey = { key: string; status: string; created_at: string };

class ClaimRejected extends Error {}

async function newestKey(token: string) {
  const response = await fetch(KEYS_URL, { headers: { authorization: `Bearer ${token}` } });
  if (!response.ok) throw new ClaimRejected(`License keys request failed: ${response.status}`);
  const { items = [] } = (await response.json()) as { items?: PortalKey[] };
  const granted = items.filter((item) => item.status === 'granted');
  granted.sort((a, b) => Date.parse(b.created_at) - Date.parse(a.created_at));
  return granted[0]?.key ?? null;
}

// Polar grants the key a few seconds after the checkout redirect, so poll briefly.
export async function claimLicense(token: string): Promise<License | null> {
  for (let attempt = 0; attempt < CLAIM_TRIES; attempt++) {
    try {
      const key = await newestKey(token);
      if (key) {
        const result = await validateLicense(key);
        if (result.ok) return result.license;
        if (result.error !== 'network') return null;
      }
    } catch (error) {
      if (error instanceof ClaimRejected) return null;
    }
    await new Promise((resolve) => setTimeout(resolve, CLAIM_DELAY_MS));
  }
  return null;
}
