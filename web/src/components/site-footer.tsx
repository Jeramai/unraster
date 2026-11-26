import Link from 'next/link';

export function SiteFooter({ newTab = false }: { newTab?: boolean }) {
  const target = newTab ? { target: '_blank', rel: 'noopener' } : {};
  return (
    <footer className="site-footer gutter">
      <Link href="/privacy" {...target}>
        Privacy
      </Link>
      <Link href="/terms" {...target}>
        Terms
      </Link>
    </footer>
  );
}
