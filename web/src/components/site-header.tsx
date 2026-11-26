import Link from 'next/link';
import { ProButton } from '@/components/pro-button';
import { SITE_NAME } from '@/lib/site';

export function SiteHeader() {
  return (
    <header className="gutter flex h-16 items-center justify-between">
      <Link href="/" className="wordmark rounded-lg lowercase">
        {SITE_NAME}
      </Link>
      <ProButton />
    </header>
  );
}
