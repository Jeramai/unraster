import type { Metadata, Viewport } from 'next';
import { OG_LOCALE, type Language } from '@/lib/i18n/locales';
import { SITE_NAME, SITE_ORIGIN } from '@/lib/site';

export const viewport: Viewport = {
  themeColor: '#ffffff',
  colorScheme: 'light',
};

export function rootMetadata(language: Language, title: string, description: string, canonical: string): Metadata {
  return {
    metadataBase: new URL(SITE_ORIGIN),
    title: { default: title, template: `%s | ${SITE_NAME}` },
    description,
    applicationName: SITE_NAME,
    referrer: 'no-referrer',
    alternates: { canonical },
    openGraph: { type: 'website', siteName: SITE_NAME, title, description, url: canonical, locale: OG_LOCALE[language] },
    twitter: { card: 'summary_large_image', title, description },
  };
}
