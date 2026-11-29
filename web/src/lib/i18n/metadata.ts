import type { Metadata } from 'next';
import { OG_LOCALE, type Language } from '@/lib/i18n/locales';
import { BASE_PATH, SITE_NAME, SITE_TITLE } from '@/lib/site';

type PageMeta = {
  language: Language;
  path: string;
  title: string | { absolute: string };
  description: string;
  languages?: Record<string, string>;
};

export function pageMetadata({ language, path, title, description, languages }: PageMeta): Metadata {
  const url = `${BASE_PATH}${path}`;
  const text = typeof title === 'string' ? title : title.absolute;
  // A page-level openGraph replaces the inherited opengraph-image, so name it again.
  const images = [{ url: `${BASE_PATH}/opengraph-image.png`, width: 1200, height: 630, alt: SITE_TITLE }];
  return {
    title,
    description,
    alternates: { canonical: url, languages },
    openGraph: { type: 'website', siteName: SITE_NAME, title: text, description, url, locale: OG_LOCALE[language], images },
    twitter: { card: 'summary_large_image', title: text, description, images },
  };
}
