import Link from 'next/link';
import { CONTENT } from '@/lib/i18n/content';
import { isPilotSlug } from '@/lib/i18n/content/types';
import { HTML_LANG, LANGUAGE_NAMES, LANGUAGES, type Language } from '@/lib/i18n/locales';
import { pagePath } from '@/lib/i18n/paths';
import { UI } from '@/lib/i18n/ui';
import { USE_CASES } from '@/lib/use-cases';

type Props = { newTab?: boolean; current?: string; language?: Language };

const COMPARISON = { slug: 'vectorizer-comparison', label: 'Vectorizer comparison', href: '/vectorizer-comparison/' };

function converterLinks(language: Language) {
  if (language === 'en') {
    return [...Object.entries(USE_CASES).map(([slug, { label }]) => ({ slug, label, href: `/${slug}/` })), COMPARISON];
  }
  return Object.entries(CONTENT[language].pages).map(([slug, { label, path }]) => ({
    slug,
    label,
    href: `/${language}/${path}/`,
  }));
}

export function SiteFooter({ newTab = false, current, language = 'en' }: Props) {
  const target = newTab ? { target: '_blank', rel: 'noopener', prefetch: false } : {};
  const ui = UI[language];
  const pageKey = current && isPilotSlug(current) ? current : 'home';
  return (
    <footer className="site-footer gutter">
      <nav aria-label={ui.converters}>
        {converterLinks(language).map(({ slug, label, href }) =>
          slug === current ? (
            <span key={slug} aria-current="page">
              {label}
            </span>
          ) : (
            <Link key={slug} href={href} {...target}>
              {label}
            </Link>
          ),
        )}
      </nav>
      <nav aria-label={ui.language}>
        {LANGUAGES.map((other) =>
          other === language ? (
            <span key={other} lang={HTML_LANG[other]} aria-current="true">
              {LANGUAGE_NAMES[other]}
            </span>
          ) : (
            <Link key={other} href={pagePath(other, pageKey)} lang={HTML_LANG[other]} hrefLang={other}>
              {LANGUAGE_NAMES[other]}
            </Link>
          ),
        )}
      </nav>
      <nav aria-label={ui.legal}>
        <Link href="/privacy/" {...target}>
          {ui.privacy}
        </Link>
        <Link href="/terms/" {...target}>
          {ui.terms}
        </Link>
      </nav>
    </footer>
  );
}
