import type { Metadata } from 'next';
import Link from 'next/link';
import { Document } from '@/components/document';
import { SiteFooter } from '@/components/site-footer';
import { SiteHeader } from '@/components/site-header';
import { rootMetadata } from '@/lib/root-metadata';
import { BASE_PATH, SITE_DESCRIPTION, SITE_NAME, SITE_TITLE } from '@/lib/site';
import './globals.css';

export { viewport } from '@/lib/root-metadata';

export const metadata: Metadata = {
  ...rootMetadata('en', SITE_TITLE, SITE_DESCRIPTION, `${BASE_PATH}/`),
  title: `Page not found | ${SITE_NAME}`,
};

export default function GlobalNotFound() {
  return (
    <Document language="en">
      <div className="app">
        <SiteHeader />
        <main id="main" className="gutter screen">
          <div />
          <div className="flex flex-wrap items-end justify-between gap-6">
            <h1 className="display-title">Page not found</h1>
            <Link href="/" className="btn btn-primary">
              Go to the converter
            </Link>
          </div>
        </main>
      </div>
      <SiteFooter />
    </Document>
  );
}
