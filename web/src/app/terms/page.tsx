import type { Metadata } from 'next';
import { LegalPage } from '@/components/legal-page';
import { CONTACT_EMAIL, OPERATOR } from '@/lib/legal';
import { PORTAL_URL } from '@/lib/pro';
import { BASE_PATH } from '@/lib/site';

export const metadata: Metadata = {
  title: 'Terms',
  description: 'The terms for the use of Unraster and Unraster Pro.',
  alternates: { canonical: `${BASE_PATH}/terms/` },
};

export default function Terms() {
  return (
    <LegalPage title="Terms">
      <h2>Who we are</h2>
      <p>
        {OPERATOR}, the Netherlands, runs Unraster. Send questions to{' '}
        <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>. When you use Unraster, you agree to these terms.
      </p>

      <h2>The service</h2>
      <p>
        Unraster converts images to vector files in your browser. The free version downloads SVG, PDF and PNG files of
        images up to 1.5 megapixels. Unraster Pro adds EPS and DXF files, larger images and ZIP downloads of many
        images.
      </p>

      <h2>Your images</h2>
      <p>
        Your images and the files that Unraster makes from them are yours. We never receive them. You must have the
        right to use the images that you convert.
      </p>

      <h2>Plans and payment</h2>
      <ul>
        <li>The day pass gives Pro for 24 hours from the purchase.</li>
        <li>The monthly and yearly plans renew at the end of each period until you cancel.</li>
        <li>The lifetime plan gives Pro with no end date. It does not renew.</li>
        <li>
          Cancel at any time in the <a href={PORTAL_URL}>customer portal</a>. Pro stays active until the end of the
          paid period.
        </li>
      </ul>
      <p>
        Polar (Polar Software, Inc.) sells Unraster Pro as the merchant of record. Polar takes the payment and adds tax
        where it applies. The <a href="https://polar.sh/legal/checkout-buyer-terms">Polar buyer terms</a> also apply to
        your purchase.
      </p>

      <h2>Refunds</h2>
      <p>
        Unraster Pro is digital content that you can use immediately. At checkout, you agree that delivery starts
        immediately and that your right to withdraw ends when you activate the license key. After activation, we give
        no refunds. This does not change your legal rights when Pro does not work as described.
      </p>

      <h2>Your license</h2>
      <p>
        Your license key is for you. Do not share or sell it. When we find abuse of a key, we can stop that key.
      </p>

      <h2>Liability</h2>
      <p>
        We supply Unraster as it is. We try to keep it correct and available, but we do not promise that it is free of
        errors or always available. Check each file before you use it. Our liability is not more than the amount that
        you paid us in the last 12 months. This limit does not apply to intent or gross negligence, or when the law
        does not permit it.
      </p>

      <h2>Changes</h2>
      <p>
        We can change these terms. We put the new terms here and change the date at the top. A change to a paid plan
        starts from the next period.
      </p>

      <h2>Law</h2>
      <p>
        Dutch law applies. When you are a consumer in the EU, you also keep the protection of the law in your country.
      </p>

      <h2>Open source</h2>
      <p>
        Unraster contains open source software. Read the{' '}
        <a href={`${BASE_PATH}/third-party-notices.txt`}>third-party notices</a>.
      </p>
    </LegalPage>
  );
}
