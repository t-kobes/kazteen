/** Знак KTC: узел пересадки, из которого расходятся три линии. */
export function LogoMark({ className = "h-8 w-8" }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
      <path d="M8 20 H20 L32 8" fill="none" stroke="var(--color-mf)" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M8 20 H34" fill="none" stroke="var(--color-mi)" strokeWidth="4.5" strokeLinecap="round" />
      <path d="M8 20 H20 L32 32" fill="none" stroke="var(--color-bh)" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="9" cy="20" r="6.5" fill="#fff" stroke="var(--color-ink)" strokeWidth="3.5" />
    </svg>
  );
}
