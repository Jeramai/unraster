'use client';

import { ArrowUpRightIcon, WarningCircleIcon, XIcon } from '@phosphor-icons/react';
import Link from 'next/link';
import { Fragment, useEffect, useId, useRef, useState, useSyncExternalStore, type FormEvent } from 'react';
import { useUi } from '@/components/ui-provider';
import { saveLicense, useLicense } from '@/hooks/use-license';
import { fill, fillParts } from '@/lib/i18n/fill';
import type { UiKey } from '@/lib/i18n/ui/en';
import { validateLicense, type License, type LicenseError } from '@/lib/license';
import {
  codeCheckoutUrl,
  isLicenseKey,
  launchActive,
  planCheckoutUrl,
  PLANS,
  PORTAL_URL,
  type LockReason,
  type Plan,
} from '@/lib/pro';

const REASONS: Record<LockReason, UiKey> = {
  format: 'reasonFormat',
  size: 'reasonSize',
  bulk: 'reasonBulk',
};

const ERRORS: Record<LicenseError, UiKey> = {
  invalid: 'keyInvalid',
  expired: 'keyExpired',
  network: 'keyNetwork',
};

type Props = {
  open: boolean;
  reason?: LockReason | null;
  onClose: () => void;
  onActivated?: () => void;
  onCheckout?: () => void;
};

export function UpgradeDialog({ open, reason, onClose, onActivated, onCheckout }: Props) {
  const ui = useUi();
  const dialog = useRef<HTMLDialogElement>(null);
  const pressedOutside = useRef(false);
  const { license, pro } = useLicense();
  const [error, setError] = useState<LicenseError | null>(null);
  const [checking, setChecking] = useState(false);
  const titleId = useId();
  const keyId = useId();

  useEffect(() => {
    const el = dialog.current;
    if (!el) return;
    if (open && !el.open) el.showModal();
    if (!open && el.open) el.close();
  }, [open]);

  const activate = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const key = String(new FormData(event.currentTarget).get('key') ?? '').trim();
    if (!key) return;
    if (!isLicenseKey(key)) {
      window.open(codeCheckoutUrl(key), '_blank', 'noopener');
      onCheckout?.();
      return;
    }
    setChecking(true);
    setError(null);
    const result = await validateLicense(key);
    setChecking(false);
    if (result.ok) saveLicense(result.license);
    if (!dialog.current?.open) return;
    if (!result.ok) return setError(result.error);
    onActivated?.();
  };

  const isOutside = (event: { clientX: number; clientY: number }) => {
    const box = dialog.current?.getBoundingClientRect();
    if (!box) return false;
    const { clientX: x, clientY: y } = event;
    return x < box.left || x > box.right || y < box.top || y > box.bottom;
  };

  return (
    <dialog
      ref={dialog}
      className="upgrade"
      aria-labelledby={titleId}
      onClose={() => {
        setError(null);
        onClose();
      }}
      onPointerDown={(event) => {
        pressedOutside.current = isOutside(event);
      }}
      onClick={(event) => {
        const outside = pressedOutside.current && event.target === event.currentTarget && isOutside(event);
        pressedOutside.current = false;
        if (outside) event.currentTarget.close();
      }}
    >
      <button type="button" className="upgrade-close" aria-label={ui.close} onClick={() => dialog.current?.close()}>
        <XIcon size={18} weight="bold" aria-hidden />
      </button>
      <h2 id={titleId} className="upgrade-title">
        Unraster Pro
      </h2>
      {pro && license ? (
        <ActivePro license={license} />
      ) : (
        <>
          {reason && <p className="text-muted">{ui[REASONS[reason]]}</p>}
          <ul className="plans">
            {PLANS.map((plan) => (
              <li key={plan.name}>
                <PlanLink plan={plan} onCheckout={onCheckout} />
              </li>
            ))}
          </ul>
          <p className="legal-note">
            {fillParts(ui.legalNote, {
              terms: (
                <Link href="/terms/" target="_blank" rel="noopener">
                  {ui.termsLink}
                </Link>
              ),
              privacy: (
                <Link href="/privacy/" target="_blank" rel="noopener">
                  {ui.privacyLink}
                </Link>
              ),
            }).map((part, index) => (
              <Fragment key={index}>{part}</Fragment>
            ))}
          </p>
          <form className="flex flex-col gap-2" onSubmit={activate}>
            <label htmlFor={keyId} className="text-sm font-medium">
              {ui.licenseKey}
            </label>
            <div className="flex gap-2">
              <input
                id={keyId}
                name="key"
                className="field"
                autoComplete="off"
                spellCheck={false}
                required
                aria-invalid={error ? true : undefined}
                aria-describedby={error ? `${keyId}-error` : undefined}
              />
              <button type="submit" className="btn btn-outline" disabled={checking}>
                {checking ? ui.checking : ui.activate}
              </button>
            </div>
            {error && (
              <p id={`${keyId}-error`} role="alert" className="flex items-center gap-2 text-sm font-medium text-danger">
                <WarningCircleIcon size={16} weight="bold" aria-hidden />
                {ui[ERRORS[error]]}
              </p>
            )}
          </form>
        </>
      )}
    </dialog>
  );
}

const noSubscribe = () => () => {};

// The static HTML has no launch price, so a build from before the end date never shows it after that date.
function PlanLink({ plan, onCheckout }: { plan: Plan; onCheckout?: () => void }) {
  const ui = useUi();
  const launch = useSyncExternalStore(noSubscribe, () => launchActive(plan, Date.now()), () => false);
  const deal = launch ? ui.launchPrice : plan.deal && ui[plan.deal];
  const per = plan.per ? ui[plan.per] : '';
  return (
    <a className="plan" href={planCheckoutUrl(plan, launch)} target="_blank" rel="noopener" onClick={onCheckout}>
      <span className="flex items-center gap-2">
        {ui[plan.name]}
        {deal && <span className="pro-tag">{deal}</span>}
      </span>
      {launch && plan.launch ? (
        <span className="flex items-baseline gap-2 font-mono">
          <s className="font-normal text-muted">
            <span className="sr-only">{ui.was} </span>
            {plan.price}
            {per}
          </s>
          <span>
            <span className="sr-only">{ui.now} </span>
            {plan.launch.price}
            {per}
          </span>
        </span>
      ) : (
        <span className="font-mono">
          {plan.price}
          {per}
        </span>
      )}
    </a>
  );
}

function formatDate(value: string, locale: string) {
  return new Intl.DateTimeFormat(locale, { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(value));
}

function ActivePro({ license }: { license: License }) {
  const ui = useUi();
  return (
    <>
      <p className="text-muted">
        {license.expiresAt ? fill(ui.activeUntil, { date: formatDate(license.expiresAt, ui.dateLocale) }) : ui.active}
      </p>
      <div className="grid gap-2 sm:grid-cols-2">
        <a className="btn btn-outline" href={PORTAL_URL} target="_blank" rel="noopener">
          {ui.manage}
          <ArrowUpRightIcon size={16} weight="bold" aria-hidden />
        </a>
        <button type="button" className="btn btn-outline" onClick={() => saveLicense(null)}>
          {ui.removeKey}
        </button>
      </div>
    </>
  );
}
