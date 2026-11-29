import Link from 'next/link';
import { ProButton } from '@/components/pro-button';
import type { Language } from '@/lib/i18n/locales';
import { pagePath } from '@/lib/i18n/paths';
import { SITE_NAME } from '@/lib/site';

export function SiteHeader({ language = 'en' }: { language?: Language }) {
  return (
    <header className="gutter flex h-16 items-center justify-between">
      <Link href={pagePath(language, 'home')} className="wordmark rounded-lg lowercase">
        {SITE_NAME}
      </Link>
      <ProButton />
    </header>
  );
}
