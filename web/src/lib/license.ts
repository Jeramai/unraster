import { POLAR_ORG_ID } from '@/lib/pro';

const VALIDATE_URL = 'https://api.polar.sh/v1/customer-portal/license-keys/validate';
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
