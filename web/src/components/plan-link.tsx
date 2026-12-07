'use client';

import { useSyncExternalStore } from 'react';
import { useUi } from '@/components/ui-provider';
import { launchActive, planCheckoutUrl, type Plan } from '@/lib/pro';

const noSubscribe = () => () => {};

// The static HTML has no launch price, so a build from before the end date never shows it after that date.
export function PlanLink({ plan, onCheckout }: { plan: Plan; onCheckout?: () => void }) {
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

