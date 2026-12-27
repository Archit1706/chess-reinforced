/** Brand mark: a crown standing on a board square. Matches app/icon.svg. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden>
      <rect width="64" height="64" rx="6" fill="#2740cf" />
      <path d="M15 40 11 19l12.500 9L32 13l8.500 15L53 19l-4 21Z" fill="#ffc93c" />
      <path d="M15 45h34v7H15z" fill="#ffffff" />
    </svg>
  );
}
