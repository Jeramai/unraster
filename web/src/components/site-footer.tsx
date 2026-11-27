import Link from 'next/link';
import { USE_CASES, type UseCaseSlug } from '@/lib/use-cases';

type Props = { newTab?: boolean; current?: UseCaseSlug };

export function SiteFooter({ newTab = false, current }: Props) {
  const target = newTab ? { target: '_blank', rel: 'noopener', prefetch: false } : {};
  return (
    <footer className="site-footer gutter">
      <nav aria-label="Converters">
        {Object.entries(USE_CASES).map(([slug, { label }]) =>
          slug === current ? (
            <span key={slug} aria-current="page">
              {label}
            </span>
          ) : (
            <Link key={slug} href={`/${slug}`} {...target}>
              {label}
            </Link>
          ),
        )}
      </nav>
      <nav aria-label="Legal">
        <Link href="/privacy" {...target}>
          Privacy
        </Link>
        <Link href="/terms" {...target}>
          Terms
        </Link>
      </nav>
    </footer>
  );
}
