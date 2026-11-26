type Props = {
  className?: string;
};

export function LogoMark({ className }: Props) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden>
      <path d="M4 6 C 8 20, 16 20, 20 6" fill="none" stroke="currentColor" strokeWidth="2" />
      <rect x="2" y="4" width="4" height="4" fill="currentColor" />
      <rect x="18" y="4" width="4" height="4" fill="currentColor" />
    </svg>
  );
}
