import { AboutTool } from '@/components/seo/AboutTool';
import { pageMetadata } from '@/lib/seo';

export const metadata = pageMetadata({
  title: '2 Player Chess on One Device, With a Clock',
  description:
    'Play chess with a friend on the same phone, tablet or computer. Free two-player board with a chess clock, three ways to sit, and a review after. No sign-up.',
  path: '/two-player',
});

export default function TwoPlayerLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      {children}
      <AboutTool
        name="Two players"
        path="/two-player"
        title="One board, two people"
        paragraphs={[
          'No second phone, no link to send. Enter your names, pick a time, and White moves first. Each move presses the clock for you.',
          'Sitting side by side, the board stays put. Passing a phone back and forth, it can turn to whoever is moving. With a tablet flat on the table between you, the far player’s pieces and clock face them.',
          'If you put the device away in the middle of a game, the clock stops and the game waits for you. These games are kept off your statistics and rating.',
        ]}
        links={[
          { href: '/play', label: 'Nobody around? Play the computer' },
          { href: '/guides/chess-time-controls', label: 'What 3+2 and 15+10 mean' },
          { href: '/guides/how-to-teach-chess-to-kids', label: 'Teaching a child to play' },
        ]}
        faqs={[
          { q: 'Can two people play chess on one phone here?', a: 'Yes. You take turns on the same screen. It is free and needs no account.' },
          { q: 'When does the clock start?', a: 'With White’s first move. From then on, every move stops your clock and starts the other one.' },
          { q: 'What happens when someone runs out of time?', a: 'They lose, unless the other player has too few pieces left to ever give checkmate. Then it is a draw.' },
          { q: 'Does it work without internet?', a: 'Yes, once you have opened the site on that device. The page is kept there.' },
        ]}
      />
    </>
  );
}
