/** MΞNKHE𓋹 with the Ξ and ankh drawn, because most phones have no glyph for them. */
export function Wordmark({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2 font-display ${className}`}>
      <span className="sr-only">منخت Menkhet</span>
      <span aria-hidden="true" dir="ltr" className="inline-flex items-baseline tracking-wide">
        M
        <svg viewBox="0 0 12 14" className="mx-[0.06em] h-[0.66em] w-[0.56em]" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
          <path d="M1 1.2h10M2.6 7h6.8M1 12.8h10" />
        </svg>
        NKHE
        <svg viewBox="0 0 14 22" className="ms-[0.08em] h-[0.98em] w-[0.62em] translate-y-[0.12em]" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round">
          <path d="M7 10.4C3.2 7.4 2.6 1.2 7 1.2s3.8 6.2 0 9.2Zm0 0V21M1.4 11.4h11.2" />
        </svg>
      </span>
      <span aria-hidden="true" className="h-[1em] border-s border-dashed border-current opacity-60" />
      <span aria-hidden="true">منخت</span>
    </span>
  );
}
