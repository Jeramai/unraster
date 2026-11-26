import { SiteHeader } from '@/components/site-header';
import { Vectorizer } from '@/components/vectorizer';

export default function Home() {
  return (
    <>
      <SiteHeader />

      <main id="main" className="mx-auto flex w-full max-w-5xl flex-1 flex-col items-center gap-12 px-4 pt-12 pb-24">
        <h1 className="hero-title max-w-[680px] text-center text-5xl font-semibold tracking-tight sm:text-6xl">
          Turn any image into <br className="hidden sm:inline" />a clean vector
        </h1>
        <Vectorizer />
      </main>
    </>
  );
}
