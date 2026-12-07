import Link from 'next/link';
import { PlanLink } from '@/components/plan-link';
import { SiteFooter } from '@/components/site-footer';
import { SiteHeader } from '@/components/site-header';
import { pageMetadata } from '@/lib/i18n/metadata';
import { en } from '@/lib/i18n/ui/en';
import type { UiKey } from '@/lib/i18n/ui/en';
import { FREE_MAX_PIXELS, PLANS, PORTAL_URL, type Plan } from '@/lib/pro';

const MEGAPIXELS = FREE_MAX_PIXELS / 1_000_000;

type Term = { name: UiKey; per: string; length: string; renews: string };

const TERMS: Term[] = [
  { name: 'planDay', per: 'once', length: '24 hours', renews: 'No' },
  { name: 'planMonthly', per: 'a month', length: 'Until you cancel', renews: 'Every month' },
  { name: 'planYearly', per: 'a year', length: 'Until you cancel', renews: 'Every year' },
  { name: 'planLifetime', per: 'once', length: 'No end date', renews: 'No' },
];

function plan(name: UiKey): Plan {
  const found = PLANS.find((candidate) => candidate.name === name);
  if (!found) throw new Error(`No ${name} plan`);
  return found;
}

const ROWS = TERMS.map((term) => ({ ...term, label: en[term.name], price: plan(term.name).price }));

const day = plan('planDay');
const monthly = plan('planMonthly');
const yearly = plan('planYearly');
const lifetime = plan('planLifetime');

const FEATURES: [string, boolean][] = [
  ['SVG, PDF and PNG files', true],
  ['Conversion in your browser, with no upload', true],
  ['EPS and DXF files', false],
  [`Images above ${MEGAPIXELS} megapixels`, false],
  ['ZIP download of many images', false],
];

export const metadata = pageMetadata({
  language: 'en',
  path: '/pricing/',
  title: 'Pricing',
  description: `Unraster is free for SVG, PDF and PNG files. Pro costs ${day.price} for a day, ${monthly.price} a month, ${yearly.price} a year or ${lifetime.price} once.`,
});

export default function Pricing() {
  return (
    <div className="legal-page">
      <SiteHeader />
      <main id="main" className="gutter">
        <article className="copy benchmark pricing">
          <h1 className="display-title">Unraster pricing</h1>
          <p>
            Unraster is free for SVG, PDF and PNG files of images up to {MEGAPIXELS} megapixels, with no account. Pro adds
            EPS and DXF files, larger images and ZIP downloads of many images. Pro costs {day.price} for a day,{' '}
            {monthly.price} a month, {yearly.price} a year or {lifetime.price} once.
          </p>

          <div className="table-scroll" role="region" aria-label="Plans" tabIndex={0}>
            <table>
              <thead>
                <tr>
                  <th scope="col">Plan</th>
                  <th scope="col">Price</th>
                  <th scope="col">Pro for</th>
                  <th scope="col">Renews</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <th scope="row">Free</th>
                  <td>$0</td>
                  <td>No Pro</td>
                  <td>No</td>
                </tr>
                {ROWS.map(({ name, label, price, per, length, renews }) => (
                  <tr key={name}>
                    <th scope="row">{label}</th>
                    <td>
                      {price} {per}
                    </td>
                    <td>{length}</td>
                    <td>{renews}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <h2>Free and Pro</h2>
          <div className="table-scroll" role="region" aria-label="Free and Pro" tabIndex={0}>
            <table>
              <thead>
                <tr>
                  <th scope="col">Feature</th>
                  <th scope="col">Free</th>
                  <th scope="col">Pro</th>
                </tr>
              </thead>
              <tbody>
                {FEATURES.map(([feature, free]) => (
                  <tr key={feature}>
                    <th scope="row">{feature}</th>
                    <td>{free ? 'Yes' : 'No'}</td>
                    <td>Yes</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <h2>Buy Pro</h2>
          <ul className="plans">
            {PLANS.map((item) => (
              <li key={item.name}>
                <PlanLink plan={item} />
              </li>
            ))}
          </ul>

          <h2>Payment</h2>
          <ul>
            <li>Polar sells Unraster Pro as the merchant of record. Polar takes the payment and adds tax where it applies.</li>
            <li>
              Cancel the monthly or yearly plan at any time in the <a href={PORTAL_URL}>customer portal</a>. Pro stays
              active until the end of the paid period.
            </li>
            <li>
              When you activate the license key, the right to withdraw ends. The <Link href="/terms/">terms</Link> give
              the full refund rules.
            </li>
          </ul>
        </article>
      </main>
      <SiteFooter />
    </div>
  );
}
