import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Document } from '@/components/document';
import { UiProvider } from '@/components/ui-provider';
import { CONTENT } from '@/lib/i18n/content';
import { isLocale, LOCALES } from '@/lib/i18n/locales';
import { pagePath } from '@/lib/i18n/paths';
import { UI } from '@/lib/i18n/ui';
import { rootMetadata } from '@/lib/root-metadata';
import { BASE_PATH } from '@/lib/site';
import '../globals.css';

export { viewport } from '@/lib/root-metadata';

export const dynamicParams = false;

export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: LayoutProps<'/[locale]'>): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const { title, description } = CONTENT[locale];
  return rootMetadata(locale, title, description, `${BASE_PATH}${pagePath(locale, 'home')}`);
}

export default async function LocaleLayout({ children, params }: LayoutProps<'/[locale]'>) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return (
    <Document language={locale}>
      <UiProvider ui={UI[locale]}>{children}</UiProvider>
    </Document>
  );
}
