import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { UseCaseView } from '@/components/use-case-page';
import { CONTENT } from '@/lib/i18n/content';
import { PILOT_SLUGS } from '@/lib/i18n/content/types';
import { isLocale, LOCALES } from '@/lib/i18n/locales';
import { pageMetadata } from '@/lib/i18n/metadata';
import { languageAlternates, pagePath } from '@/lib/i18n/paths';
import { USE_CASES, type UseCase } from '@/lib/use-cases';

export const dynamicParams = false;

export function generateStaticParams() {
  return LOCALES.flatMap((locale) => PILOT_SLUGS.map((pilot) => ({ locale, slug: CONTENT[locale].pages[pilot].path })));
}

async function resolve(params: PageProps<'/[locale]/[slug]'>['params']) {
  const { locale, slug } = await params;
  if (!isLocale(locale)) notFound();
  const key = PILOT_SLUGS.find((pilot) => CONTENT[locale].pages[pilot].path === slug);
  if (!key) notFound();
  return { locale, key, page: CONTENT[locale].pages[key] };
}

export async function generateMetadata({ params }: PageProps<'/[locale]/[slug]'>): Promise<Metadata> {
  const { locale, key, page } = await resolve(params);
  return pageMetadata({
    language: locale,
    path: pagePath(locale, key),
    title: page.title,
    description: page.description,
    languages: languageAlternates(key),
  });
}

export default async function LocaleUseCase({ params }: PageProps<'/[locale]/[slug]'>) {
  const { locale, key, page } = await resolve(params);
  const { format }: UseCase = USE_CASES[key];
  return <UseCaseView slug={key} language={locale} format={format} {...page} />;
}
