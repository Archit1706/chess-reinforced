import { AboutTool } from '@/components/seo/AboutTool';
import Link from 'next/link';
import { OPPONENTS } from '@/lib/opponents/cast';
import { pageMetadata } from '@/lib/seo';

export const metadata = pageMetadata({
  title: 'Play Chess Against the Computer Free',
  description:
    'Play chess against the computer for free. Choose from seven opponents with their own style, from beginner to 2500, with hints and a review after. No sign-up.',
  path: '/play',
});

export default function PlayLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      {children}
      <AboutTool
        name="Play"
        path="/play"
        title="Play the computer, then learn from it"
        paragraphs={[
          'Choose an opponent, a level from about 800 to 2500 and your color, then start. There is no clock and nothing to install: the engine runs in your browser.',
          'Stuck? Hint shows a strong move as an arrow. When the game ends, the review grades each of your moves and marks where the game turned. Finished games are saved under Games, where your own mistakes come back as puzzles.',
        ]}
        links={[
          { href: '/two-player', label: 'Play a friend on the same device, with a clock' },
          { href: '/guides/how-to-play-chess', label: 'New here? How to play chess' },
          { href: '/guides/best-chess-openings-for-beginners', label: 'Pick a first opening' },
          { href: '/guides/how-to-get-better-at-chess', label: 'How to get better at chess' },
        ]}
        faqs={[
          { q: 'Is it free to play chess against the computer here?', a: 'Yes. It is free, with no limit on games and no account needed.' },
          { q: 'Do the opponents really play differently?', a: 'Yes. Each has its own favorite openings and its own taste in moves: one attacks your king, one trades everything off, one brings the queen out early. A style only chooses between moves that are about equally good, so the level stays the same.' },
          { q: 'Which level should a beginner choose?', a: 'Start at the lowest level. When you win most of your games, move up one step.' },
          { q: 'Which chess engine does it use?', a: 'Stockfish, the open-source engine, at higher levels. At the easiest levels a simpler built-in engine plays, because Stockfish can’t play that gently.' },
          { q: 'Can I take a move back?', a: 'Yes. “Take back” returns the game to your previous turn.' },
        ]}
      >
        <section className="container mx-auto mt-14 max-w-6xl px-4">
          <h2 className="text-2xl font-bold sm:text-3xl">The opponents</h2>
          <ul className="mt-5 grid gap-x-16 border-t-2 border-foreground lg:grid-cols-2">
            {OPPONENTS.map((o) => (
              <li key={o.id} className="flex gap-4 border-b border-border py-4">
                <span aria-hidden className="w-9 shrink-0 text-center text-4xl leading-none">
                  {o.piece}
                  {'\uFE0E'}
                </span>
                <div>
                  <h3 className="font-display text-lg font-bold">{o.name}</h3>
                  <p className="mt-1 leading-relaxed">
                    {o.about} {o.beatIt}{' '}
                    <Link
                      href={o.learn.href}
                      className="font-medium text-primary-600 underline decoration-1 underline-offset-4 hover:decoration-2 dark:text-primary-300"
                    >
                      {o.learn.label}
                    </Link>
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </section>
      </AboutTool>
    </>
  );
}
