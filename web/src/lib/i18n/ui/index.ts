import type { Language } from '@/lib/i18n/locales';
import { en, type Ui } from '@/lib/i18n/ui/en';
import { es } from '@/lib/i18n/ui/es';
import { fr } from '@/lib/i18n/ui/fr';
import { ja } from '@/lib/i18n/ui/ja';
import { pt } from '@/lib/i18n/ui/pt';

export const UI: Record<Language, Ui> = { en, es, pt, fr, ja };
