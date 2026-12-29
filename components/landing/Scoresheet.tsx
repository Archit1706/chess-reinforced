import Link from 'next/link';

interface Entry {
  title: string;
  text: string;
  href: string;
}

// Paired like moves: something you do, then what it sets up.
const rows: [Entry, Entry][] = [
  [
    {
      title: 'Take a lesson',
      text: '65 lessons across 13 modules, taught on boards you play on.',
      href: '/lessons',
    },
    {
      title: 'Drill it with puzzles',
      text: 'Real Lichess positions near your rating, a daily puzzle and timed Rush.',
      href: '/puzzles',
    },
  ],
  [
    {
      title: 'Play the computer',
      text: 'From a gentle 800 up to Stockfish at 2500, with hints when you’re stuck.',
      href: '/play',
    },
    {
      title: 'Review the game',
      text: 'Every move graded, then your own blunders handed back as puzzles.',
      href: '/games',
    },
  ],
  [
    {
      title: 'Play a friend',
      text: 'Two people, one phone or tablet, and a chess clock that presses itself.',
      href: '/two-player',
    },
    {
      title: 'Learn the squares',
      text: 'A 30-second drill, so moves like Nf3 read as easily as words.',
      href: '/coordinates',
    },
  ],
  [
    {
      title: 'Drill an opening',
      text: '11 openings: see why each move is played, then play it from memory.',
      href: '/openings',
    },
    {
      title: 'Replay a famous game',
      text: 'Morphy, Fischer and Anderssen, one move at a time.',
      href: '/study',
    },
  ],
  [
    {
      title: 'Question the engine',
      text: 'Set up any position and see the best move and the line behind it.',
      href: '/analysis',
    },
    {
      title: 'Meet your misses again',
      text: 'Puzzles you got wrong come back later, until you get them right.',
      href: '/puzzles',
    },
  ],
];

function Cell({ entry, side }: { entry: Entry; side: 'White' | 'Black' }) {
  return (
    <Link
      href={entry.href}
      className="group relative isolate block px-4 py-5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring sm:px-6 sm:py-7"
    >
      <span
        aria-hidden
        className="absolute inset-0 -z-10 origin-left scale-x-0 bg-signal transition-transform duration-300 ease-out group-hover:scale-x-100 group-focus-visible:scale-x-100 motion-reduce:transition-none"
      />
      <span className="sr-only">{side}: </span>
      <span className="block font-display text-xl font-bold tracking-[-0.03em] transition-colors group-hover:text-ink group-focus-visible:text-ink sm:text-2xl">
        {entry.title}
      </span>
      <span className="mt-1.5 block max-w-[38ch] text-muted-foreground transition-colors group-hover:text-ink/80 group-focus-visible:text-ink/80">
        {entry.text}
      </span>
    </Link>
  );
}

/** The feature list, laid out as a tournament scoresheet. */
export function Scoresheet() {
  return (
    <div className="border-y-2 border-foreground">
      <div
        aria-hidden
        className="hidden grid-cols-[4.5rem_1fr_1fr] border-b border-foreground text-sm font-semibold md:grid"
      >
        <span className="px-2 py-2">Move</span>
        <span className="border-l border-border px-6 py-2">White</span>
        <span className="border-l border-border px-6 py-2">Black</span>
      </div>
      <ol className="divide-y divide-border">
        {rows.map(([white, black], i) => (
          <li key={white.title} className="grid grid-cols-[3rem_1fr] md:grid-cols-[4.5rem_1fr_1fr]">
            <span
              aria-hidden
              className="row-span-2 px-2 py-5 font-display text-xl font-bold text-primary-600 dark:text-primary-300 sm:py-7 sm:text-2xl md:row-span-1"
            >
              {i + 1}.
            </span>
            <div className="border-l border-border">
              <Cell entry={white} side="White" />
            </div>
            <div className="border-l border-t border-border md:border-t-0">
              <Cell entry={black} side="Black" />
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
