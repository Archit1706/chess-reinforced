import { PuzzleTrainer } from '@/components/puzzles/PuzzleTrainer';
import { AboutTool } from '@/components/seo/AboutTool';
import { pageMetadata } from '@/lib/seo';
import { puzzleThemes } from '@/prisma/content/puzzle-themes';

export const metadata = pageMetadata({
  title: 'Free Chess Puzzles: Daily, Practice and Rush',
  description:
    'Solve free chess puzzles from real Lichess games: a new daily puzzle, practice at your rating, timed Puzzle Rush, and review of the ones you missed.',
  path: '/puzzles',
});

export default function PuzzlesPage() {
  return (
    <>
      <PuzzleTrainer />
      <AboutTool
        name="Puzzles"
        path="/puzzles"
        title="Practice one pattern at a time"
        paragraphs={[
          'Every puzzle here comes from a real game in the open Lichess database. Practice picks positions near your rating, and any puzzle you miss returns later in Review, first after minutes and then after days, until you solve it.',
          'To drill a single idea, choose a set below. Each one runs from easy to hard and has an answer list.',
        ]}
        links={puzzleThemes.map((t) => ({ href: `/puzzles/${t.slug}`, label: `${t.name} puzzles` }))}
        faqs={[
          { q: 'Are the chess puzzles free?', a: 'Yes. All of them are free, with no limit and no account needed.' },
          { q: 'When does the daily puzzle change?', a: 'Every day at midnight UTC. Everyone gets the same one.' },
          { q: 'How many puzzles should I do a day?', a: 'Ten that you think through properly are worth more than fifty guesses. Work out the whole line before you move.' },
          { q: 'What is Puzzle Rush?', a: 'A five-minute race to solve as many puzzles as you can. One wrong move ends the run.' },
        ]}
      />
    </>
  );
}
