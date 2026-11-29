export const LOCALES = ['es', 'pt', 'fr', 'ja'] as const;

export type Locale = (typeof LOCALES)[number];

export type Language = 'en' | Locale;

export const LANGUAGES: readonly Language[] = ['en', ...LOCALES];

export const LANGUAGE_NAMES: Record<Language, string> = {
  en: 'English',
  es: 'Español',
  pt: 'Português',
  fr: 'Français',
  ja: '日本語',
};

export const HTML_LANG: Record<Language, string> = { en: 'en', es: 'es', pt: 'pt-BR', fr: 'fr', ja: 'ja' };

export const OG_LOCALE: Record<Language, string> = { en: 'en', es: 'es_ES', pt: 'pt_BR', fr: 'fr_FR', ja: 'ja_JP' };

export function isLocale(value: string): value is Locale {
  return (LOCALES as readonly string[]).includes(value);
}
