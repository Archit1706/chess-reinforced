import Link from 'next/link';
import { LogoMark } from '@/components/layout/Logo';
import { footerColumns } from '@/lib/site-links';
import { cn } from '@/lib/utils';

/** Links to the main sections, on every page. `flush` drops the gap above it. */
export function SiteFooter({ flush = false }: { flush?: boolean }) {
  return (
    <footer className={cn('bg-ink py-12 text-white', !flush && 'mt-16')}>
      <div className="container mx-auto grid gap-10 px-4 md:grid-cols-[1.3fr_2fr]">
        <div>
          <div className="flex items-center gap-2.5">
            <LogoMark className="h-8 w-8" />
            <span className="font-display text-lg font-extrabold tracking-[-0.04em]">
              Chess Reinforced
            </span>
          </div>
          <p className="mt-3 max-w-[36ch] text-sm text-white/70">
            Free chess lessons, puzzles and an engine to play. Engine by Stockfish. Puzzles from the
            Lichess open database.
          </p>
        </div>
        <nav aria-label="Footer" className="grid grid-cols-2 gap-8 sm:grid-cols-3">
          {footerColumns.map((column) => (
            <div key={column.title}>
              <p className="font-display font-bold text-signal">{column.title}</p>
              <ul className="mt-3 space-y-2 text-sm">
                {column.links.map((link) => (
                  <li key={link.href}>
                    <Link href={link.href} className="underline-offset-4 hover:underline">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
      </div>
    </footer>
  );
}
