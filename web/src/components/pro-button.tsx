'use client';

import { SealCheckIcon } from '@phosphor-icons/react';
import { useEffect, useState } from 'react';
import { useUi } from '@/components/ui-provider';
import { UpgradeDialog } from '@/components/upgrade-dialog';
import { claimCheckout, useClaiming, useLicense } from '@/hooks/use-license';

const TOKEN_PARAM = 'customer_session_token';

function takeCheckoutToken() {
  const url = new URL(window.location.href);
  const token = url.searchParams.get(TOKEN_PARAM);
  if (!token) return null;
  url.searchParams.delete(TOKEN_PARAM);
  window.history.replaceState(null, '', url);
  return token;
}

export function ProButton() {
  const ui = useUi();
  const [open, setOpen] = useState(false);
  const claiming = useClaiming();
  const { pro } = useLicense();

  useEffect(() => {
    const token = takeCheckoutToken();
    if (!token) return;
    claimCheckout(token).then((ok) => {
      if (!ok) setOpen(true);
    });
  }, []);

  return (
    <>
      <button
        type="button"
        className="btn btn-outline btn-small pro-button"
        data-pro={pro || undefined}
        disabled={claiming}
        onClick={() => setOpen(true)}
      >
        <SealCheckIcon size={18} weight={pro ? 'fill' : 'bold'} aria-hidden />
        {claiming ? ui.activating : 'Pro'}
      </button>
      <UpgradeDialog open={open} onClose={() => setOpen(false)} onActivated={() => setOpen(false)} />
    </>
  );
}
