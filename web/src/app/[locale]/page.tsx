import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { JsonLd } from '@/components/json-ld';
import { SiteFooter } from '@/components/site-footer';
import { SiteHeader } from '@/components/site-header';
import { Vectorizer } from '@/components/vectorizer';
import { appSchema } from '@/lib/app-schema';
import { CONTENT } from '@/lib/i18n/content';
import { isLocale } from '@/lib/i18n/locales';
import { pageMetadata } from '@/lib/i18n/metadata';
import { languageAlternates, pagePath } from '@/lib/i18n/paths';

export async function generateMetadata({ params }: PageProps<'/[locale]'>): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const { title, description } = CONTENT[locale];
  return pageMetadata({
    language: locale,
    path: pagePath(locale, 'home'),
    title: { absolute: title },
    description,
    languages: languageAlternates('home'),
  });
}

export default async function LocaleHome({ params }: PageProps<'/[locale]'>) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return (
    <>
      <div className="app">
        <SiteHeader language={locale} />
        <Vectorizer />
      </div>
      <SiteFooter newTab language={locale} />
      <JsonLd data={appSchema(locale)} />
    </>
  );
}
