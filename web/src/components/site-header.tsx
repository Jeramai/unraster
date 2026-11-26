import Link from 'next/link';
import { LogoMark } from '@/components/logo-mark';
import { SITE_NAME } from '@/lib/site';

export function SiteHeader() {
  return (
    <header className="mx-auto flex h-16 w-full max-w-5xl items-center px-4">
      <Link href="/" className="flex items-center gap-2 rounded-lg text-lg font-semibold">
        <LogoMark className="size-6 text-accent" />
        {SITE_NAME}
      </Link>
    </header>
  );
}
