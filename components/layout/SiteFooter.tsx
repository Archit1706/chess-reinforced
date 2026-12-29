import Link from 'next/link';
import { LogoMark } from '@/components/layout/Logo';
import { cn } from '@/lib/utils';

const columns = [
  {
    title: 'Learn',
    links: [
      { href: '/lessons', label: 'All lessons' },
      { href: '/guides', label: 'Chess guides' },
      { href: '/guides/how-to-play-chess', label: 'How to play chess' },
      { href: '/guides/best-chess-openings-for-beginners', label: 'Openings for beginners' },
      { href: '/guides/chess-terms', label: 'Chess terms' },
    ],
  },
  {
    title: 'Practice',
    links: [
      { href: '/puzzles', label: 'Daily puzzle' },
      { href: '/puzzles/mate-in-1', label: 'Mate in 1 puzzles' },
      { href: '/puzzles/mate-in-2', label: 'Mate in 2 puzzles' },
      { href: '/puzzles/fork', label: 'Fork puzzles' },
      { href: '/openings', label: 'Opening trainer' },
      { href: '/coordinates', label: 'Coordinates trainer' },
    ],
  },
  {
    title: 'Play and study',
    links: [
      { href: '/play', label: 'Play the computer' },
      { href: '/two-player', label: 'Two players, one device' },
      { href: '/analysis', label: 'Analysis board' },
      { href: '/study', label: 'Famous games' },
      { href: '/dashboard', label: 'Your progress' },
    ],
  },
];

/** Links to the main sections, on every content page. `flush` drops the gap above it. */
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
          {columns.map((column) => (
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
