import { AboutTool } from '@/components/seo/AboutTool';
import { pageMetadata } from '@/lib/seo';

export const metadata = pageMetadata({
  title: 'Play Chess Against the Computer Free',
  description:
    'Play chess against the computer online for free, from beginner level to Stockfish at 2500. Get hints when stuck and a move-by-move review after. No sign-up.',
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
          'Choose a level from about 800 to 2500, pick your color and start. There is no clock and nothing to install: the engine runs in your browser.',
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
          { q: 'Which level should a beginner choose?', a: 'Start at the lowest level. When you win most of your games, move up one step.' },
          { q: 'Which chess engine does it use?', a: 'Stockfish, the open-source engine, at higher levels. At the easiest levels a simpler built-in engine plays, because Stockfish can’t play that gently.' },
          { q: 'Can I take a move back?', a: 'Yes. “Take back” returns the game to your previous turn.' },
        ]}
      />
    </>
  );
}
