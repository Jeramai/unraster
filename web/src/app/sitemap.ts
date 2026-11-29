import { readdirSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import type { MetadataRoute } from 'next';
import { isPilotSlug, PILOT_SLUGS } from '@/lib/i18n/content/types';
import { LOCALES } from '@/lib/i18n/locales';
import { languageAlternates, pagePath, type PageKey } from '@/lib/i18n/paths';
import { SITE_URL } from '@/lib/site';

export const dynamic = 'force-static';

const APP_DIR = join(process.cwd(), 'src', 'app');

function englishRoutes() {
  return readdirSync(APP_DIR, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile() && entry.name === 'page.tsx')
    .map((entry) => relative(APP_DIR, entry.parentPath).split(sep))
    .filter((segments) => !segments.some((segment) => segment.startsWith('[')))
    .map((segments) => segments.filter((segment) => segment && !segment.startsWith('(')).join('/'));
}

function englishKey(route: string): PageKey | undefined {
  if (route === '') return 'home';
  return isPilotSlug(route) ? route : undefined;
}

function entry(path: string, key?: PageKey): MetadataRoute.Sitemap[number] {
  const languages = key ? languageAlternates(key, SITE_URL) : undefined;
  return { url: `${SITE_URL}${path}`, ...(languages && { alternates: { languages } }) };
}

export default function sitemap(): MetadataRoute.Sitemap {
  const english = englishRoutes().map((route) => entry(route ? `/${route}/` : '/', englishKey(route)));
  const localized = LOCALES.flatMap((locale) =>
    (['home', ...PILOT_SLUGS] as const).map((key) => entry(pagePath(locale, key), key)),
  );
  return [...english, ...localized].sort((a, b) => a.url.localeCompare(b.url));
}
