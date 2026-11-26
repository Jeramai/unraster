'use client';

import { WarningCircleIcon, XIcon } from '@phosphor-icons/react';
import { useEffect, useId, useRef, useState, type FormEvent } from 'react';
import { saveLicense } from '@/hooks/use-license';
import { validateLicense, type LicenseError } from '@/lib/license';
import { CHECKOUT_DAY_URL, CHECKOUT_PRO_URL, type LockReason } from '@/lib/pro';

const REASONS: Record<LockReason, string> = {
  format: 'EPS and DXF are Pro formats.',
  size: 'Images above 1.5 MP need Pro.',
};

const ERRORS: Record<LicenseError, string> = {
  invalid: 'This key is not valid.',
  expired: 'This key has expired.',
  network: 'Could not check the key. Try again.',
};

type Props = {
  reason: LockReason | null;
  onClose: () => void;
  onActivated: () => void;
};

export function UpgradeDialog({ reason, onClose, onActivated }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const pressedOutside = useRef(false);
  const [error, setError] = useState<LicenseError | null>(null);
  const [checking, setChecking] = useState(false);
  const titleId = useId();
  const keyId = useId();

  useEffect(() => {
    const el = dialog.current;
    if (!el) return;
    if (reason && !el.open) el.showModal();
    if (!reason && el.open) el.close();
  }, [reason]);

  const activate = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const key = String(new FormData(event.currentTarget).get('key') ?? '').trim();
    if (!key) return;
    setChecking(true);
    setError(null);
    const result = await validateLicense(key);
    setChecking(false);
    if (result.ok) saveLicense(result.license);
    if (!dialog.current?.open) return;
    if (!result.ok) return setError(result.error);
    onActivated();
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
      <button type="button" className="upgrade-close" aria-label="Close" onClick={() => dialog.current?.close()}>
        <XIcon size={18} weight="bold" aria-hidden />
      </button>
      <h2 id={titleId} className="upgrade-title">
        Unraster Pro
      </h2>
      {reason && <p className="text-muted">{REASONS[reason]}</p>}
      <div className="grid gap-2 sm:grid-cols-2">
        <a className="btn btn-primary" href={CHECKOUT_PRO_URL} target="_blank" rel="noopener">
          Get Pro
        </a>
        <a className="btn btn-outline" href={CHECKOUT_DAY_URL} target="_blank" rel="noopener">
          Day pass
        </a>
      </div>
      <form className="flex flex-col gap-2" onSubmit={activate}>
        <label htmlFor={keyId} className="text-sm font-medium">
          License key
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
            {checking ? 'Checking' : 'Activate'}
          </button>
        </div>
        {error && (
          <p id={`${keyId}-error`} role="alert" className="flex items-center gap-2 text-sm font-medium text-danger">
            <WarningCircleIcon size={16} weight="bold" aria-hidden />
            {ERRORS[error]}
          </p>
        )}
      </form>
    </dialog>
  );
}
