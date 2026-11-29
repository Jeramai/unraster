import { es } from '@/lib/i18n/content/es';
import { fr } from '@/lib/i18n/content/fr';
import { ja } from '@/lib/i18n/content/ja';
import { pt } from '@/lib/i18n/content/pt';
import type { LocaleContent } from '@/lib/i18n/content/types';
import type { Locale } from '@/lib/i18n/locales';

export const CONTENT: Record<Locale, LocaleContent> = { es, pt, fr, ja };
