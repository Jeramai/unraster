'use client';

import { useEffect, useMemo, useSyncExternalStore } from 'react';
import { claimLicense, isActive, RECHECK_MS, validateLicense, type License } from '@/lib/license';

const STORAGE_KEY = 'unraster.license';
const listeners = new Set<() => void>();
let fallback: string | null = null;

function read() {
  try {
    return localStorage.getItem(STORAGE_KEY) ?? fallback;
  } catch {
    return fallback;
  }
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener('storage', listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener('storage', listener);
  };
}

function parse(raw: string | null): License | null {
  if (!raw) return null;
  try {
    return JSON.parse(raw) as License;
  } catch {
    return null;
  }
}

export function saveLicense(license: License | null) {
  const value = license ? JSON.stringify(license) : null;
  fallback = null;
  try {
    if (value) localStorage.setItem(STORAGE_KEY, value);
    else localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Blocked storage keeps the key in memory for this page only.
    fallback = value;
  }
  listeners.forEach((listener) => listener());
}

let claiming = false;
let rechecking = false;

function notify() {
  listeners.forEach((listener) => listener());
}

export async function claimCheckout(token: string) {
  claiming = true;
  notify();
  const license = await claimLicense(token);
  claiming = false;
  if (license) saveLicense(license);
  else notify();
  return license !== null;
}

export function useClaiming() {
  return useSyncExternalStore(
    subscribe,
    () => claiming,
    () => false,
  );
}

export function useLicense() {
  const raw = useSyncExternalStore(subscribe, read, () => null);
  const license = useMemo(() => parse(raw), [raw]);

  useEffect(() => {
    if (!license || rechecking || Date.now() - license.checkedAt < RECHECK_MS) return;
    rechecking = true;
    validateLicense(license.key)
      .then((result) => {
        if (result.ok) saveLicense(result.license);
        else if (result.error !== 'network') saveLicense(null);
      })
      .finally(() => {
        rechecking = false;
      });
  }, [license]);

  return { license, pro: isActive(license) };
}
