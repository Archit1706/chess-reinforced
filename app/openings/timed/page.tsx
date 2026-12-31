import { TimedDrill } from '@/components/openings/TimedDrill';
import { AboutTool } from '@/components/seo/AboutTool';
import { lineId, openings, practiceLines } from '@/lib/openings/lines';
import { buildCards } from '@/lib/openings/timed';
import { pageMetadata } from '@/lib/seo';

export const metadata = pageMetadata({
  title: 'Timed Chess Opening Drill',
  description:
    'Test your chess openings against the clock. Positions from real opening lines appear one after another: play the right move in as many as you can. Free.',
  path: '/openings/timed',
});

const choices = openings.map((o) => ({
  slug: o.slug,
  name: o.name,
  lines: o.lines.map((l) => lineId(o.slug, l.id)),
}));

export default function TimedDrillPage() {
  return (
    <>
      <div className="container mx-auto px-4 pt-6 [--stage-chrome:14rem]">
        <h1 className="mb-4 text-2xl font-extrabold sm:text-4xl">Timed opening drill</h1>
        <TimedDrill cards={buildCards(practiceLines())} openings={choices} />
      </div>
      <AboutTool
        name="Timed opening drill"
        path="/openings/timed"
        title="Know it, and know it fast"
        paragraphs={[
          'In a quick game there is no time to work your opening out again. This drill drops you into the middle of a line, tells you which opening it is, and asks for the next move.',
          'When you miss one, the board shows the right move while the clock runs on, and the same position comes back a little later. After the round you see every position you missed or were slow on, and each one leads back to its line.',
          'It asks about lines you’ve already practiced, if you have any. You can also pick one opening, or all of them.',
        ]}
        links={[
          { href: '/openings', label: 'Learn a new opening line first' },
          { href: '/openings/practice', label: 'Repeat the lines that are due, without a clock' },
          { href: '/guides/chess-time-controls', label: 'What blitz, rapid and bullet mean' },
        ]}
        faqs={[
          { q: 'Why is my move wrong when it looks fine?', a: 'The drill asks for the move of the line, and there is often more than one good move. Open the line from the list after the round: there, an engine tells you if your move was fine too.' },
          { q: 'Does a miss change when my lines come back?', a: 'No. A slip in a hurry doesn’t mean you’ve forgotten a line, so the practice schedule stays as it is.' },
          { q: 'Where is my best score kept?', a: 'In this browser, separately for each choice of lines and time.' },
        ]}
      />
    </>
  );
}
