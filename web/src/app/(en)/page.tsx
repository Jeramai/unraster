import { HomeAbout } from '@/components/home-about';
import { JsonLd } from '@/components/json-ld';
import { SiteFooter } from '@/components/site-footer';
import { SiteHeader } from '@/components/site-header';
import { Vectorizer } from '@/components/vectorizer';
import { appSchema } from '@/lib/app-schema';
import { pageMetadata } from '@/lib/i18n/metadata';
import { languageAlternates } from '@/lib/i18n/paths';
import { SITE_DESCRIPTION, SITE_TITLE } from '@/lib/site';

export const metadata = pageMetadata({
  language: 'en',
  path: '/',
  title: { absolute: SITE_TITLE },
  description: SITE_DESCRIPTION,
  languages: languageAlternates('home'),
});

export default function Home() {
  return (
    <>
      <div className="app">
        <SiteHeader />
        <Vectorizer />
      </div>
      <HomeAbout />
      <SiteFooter newTab />
      <JsonLd data={appSchema('en')} />
    </>
  );
}
