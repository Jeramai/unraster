import type { Metadata } from 'next';
import { LegalPage } from '@/components/legal-page';
import { CONTACT_EMAIL, OPERATOR } from '@/lib/legal';
import { BASE_PATH } from '@/lib/site';

export const metadata: Metadata = {
  title: 'Privacy',
  description: 'Unraster converts your images in your browser. Your images never leave your device.',
  alternates: { canonical: `${BASE_PATH}/privacy/` },
};

export default function Privacy() {
  return (
    <LegalPage title="Privacy">
      <h2>Your images stay on your device</h2>
      <p>
        Unraster converts your images in your browser. We do not upload, see or keep your images or the files that
        Unraster makes from them.
      </p>

      <h2>Who is responsible</h2>
      <p>
        {OPERATOR}, the Netherlands, runs Unraster and is the controller for the personal data on this page. Send
        questions to <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
      </p>

      <h2>No cookies, no trackers</h2>
      <p>
        Unraster sets no cookies. It uses no ads and no trackers that follow you across sites. The fonts come with the
        site, so your browser does not contact a font service.
      </p>

      <h2>Visitor statistics</h2>
      <p>
        We count page views with Cloudflare Web Analytics. It sets no cookies, keeps no IP addresses and does not
        identify you or follow you to other sites. Your browser sends the page address, the referring page, your
        browser type and page load times to Cloudflare. We see only totals, such as page views per day and per country.
        Read the <a href="https://www.cloudflare.com/privacypolicy/">Cloudflare privacy policy</a> for more.
      </p>

      <h2>Hosting</h2>
      <p>
        GitHub Pages hosts the site. When you open a page, GitHub receives your IP address and the data that your
        browser sends with each request. GitHub uses this data to deliver and protect the site. Read the{' '}
        <a href="https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement">
          GitHub Privacy Statement
        </a>{' '}
        for more.
      </p>

      <h2>Purchases</h2>
      <p>
        Polar (Polar Software, Inc.) sells Unraster Pro as the merchant of record. At checkout, Polar collects your
        name, email address, billing address and payment details. We receive your name, email address and the order
        details from Polar, so that we can give you your license and help you. Polar keeps order records as tax law
        requires. Read the <a href="https://polar.sh/legal/privacy-policy">Polar privacy policy</a> for more.
      </p>

      <h2>License checks</h2>
      <p>
        When you activate a license key, your browser sends the key to Polar to check it. Your browser checks the key
        again one time each day. After a purchase, your browser uses a token from Polar to get your new key. These
        requests do not include your images.
      </p>

      <h2>Data in your browser</h2>
      <p>
        Your browser keeps your license key, its end date and the time of the last check in local storage. This data
        does not leave your device, except for the license checks above. To delete it, remove the key in the Pro
        dialog or clear the site data in your browser.
      </p>

      <h2>Legal basis</h2>
      <ul>
        <li>Delivery of the site and the license checks: our legitimate interest in a safe, working service.</li>
        <li>Visitor statistics: our legitimate interest in knowing which pages people use.</li>
        <li>Purchases and support: the performance of the contract with you.</li>
        <li>Order records: the legal obligations for tax records.</li>
      </ul>

      <h2>Transfers outside the EU</h2>
      <p>
        GitHub, Cloudflare and Polar are companies in the United States. They transfer data under the safeguards that
        their privacy policies describe.
      </p>

      <h2>Your rights</h2>
      <p>
        You can ask for access to your personal data, and ask us to correct or delete it. You can also object to its
        use, or ask us to limit it or give you a copy. Send the request to{' '}
        <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>. You can also complain to the Dutch data protection
        authority, the <a href="https://autoriteitpersoonsgegevens.nl">Autoriteit Persoonsgegevens</a>.
      </p>

      <h2>Changes</h2>
      <p>We put changes to this page here and change the date at the top.</p>
    </LegalPage>
  );
}
