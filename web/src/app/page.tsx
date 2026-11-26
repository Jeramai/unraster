import { SiteHeader } from '@/components/site-header';
import { Vectorizer } from '@/components/vectorizer';

export default function Home() {
  return (
    <div className="app">
      <SiteHeader />
      <Vectorizer />
    </div>
  );
}
