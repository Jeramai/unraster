import { SiteFooter } from '@/components/site-footer';
import { SiteHeader } from '@/components/site-header';
import { Vectorizer } from '@/components/vectorizer';

export default function Home() {
  return (
    <>
      <div className="app">
        <SiteHeader />
        <Vectorizer />
      </div>
      <SiteFooter newTab />
    </>
  );
}
