import { CONTENT } from '@/lib/i18n/content';
import type { PilotSlug } from '@/lib/i18n/content/types';
import { LOCALES, type Language } from '@/lib/i18n/locales';
import { BASE_PATH } from '@/lib/site';

export type PageKey = 'home' | PilotSlug;

export function pagePath(language: Language, key: PageKey): string {
  if (language === 'en') return key === 'home' ? '/' : `/${key}/`;
  return key === 'home' ? `/${language}/` : `/${language}/${CONTENT[language].pages[key].path}/`;
}

export function languageAlternates(key: PageKey, prefix = BASE_PATH): Record<string, string> {
  const english = `${prefix}${pagePath('en', key)}`;
  return {
    'x-default': english,
    en: english,
    ...Object.fromEntries(LOCALES.map((locale) => [locale, `${prefix}${pagePath(locale, key)}`])),
  };
}
