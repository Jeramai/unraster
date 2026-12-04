import { Geist, Geist_Mono, Unbounded } from 'next/font/google';
import type { ReactNode } from 'react';
import { Analytics } from '@/components/analytics';
import { ServiceWorker } from '@/components/service-worker';
import { HTML_LANG, type Language } from '@/lib/i18n/locales';
import { UI } from '@/lib/i18n/ui';

const geist = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

const unbounded = Unbounded({
  variable: '--font-unbounded',
  weight: ['500', '800'],
  subsets: ['latin'],
});

export function Document({ language, children }: { language: Language; children: ReactNode }) {
  return (
    <html lang={HTML_LANG[language]} className={`${geist.variable} ${geistMono.variable} ${unbounded.variable} antialiased`}>
      <body>
        <a href="#main" className="skip-link">
          {UI[language].skipToContent}
        </a>
        {children}
        <ServiceWorker />
        <Analytics />
      </body>
    </html>
  );
}
