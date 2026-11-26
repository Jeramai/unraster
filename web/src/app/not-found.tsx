import type { Metadata } from 'next';
import Link from 'next/link';
import { SiteHeader } from '@/components/site-header';

export const metadata: Metadata = {
  title: 'Page not found',
};

export default function NotFound() {
  return (
    <>
      <SiteHeader />

      <main id="main" className="mx-auto flex w-full max-w-5xl flex-1 flex-col items-center gap-8 px-4 pt-24 pb-24">
        <h1 className="hero-title text-center text-5xl font-semibold tracking-tight">Page not found</h1>
        <Link href="/" className="btn btn-primary">
          Go to the converter
        </Link>
      </main>
    </>
  );
}
