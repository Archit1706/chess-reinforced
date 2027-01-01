import { Suspense } from 'react';
import { MyOpenings } from '@/components/openings/MyOpenings';
import { AboutTool } from '@/components/seo/AboutTool';
import { pageMetadata } from '@/lib/seo';

export const metadata = pageMetadata({
  title: 'Add Your Own Chess Openings From PGN',
  description:
    'Turn your own chess opening lines into practice. Paste a PGN or a Lichess study, with variations and comments, then play each line from memory. Free.',
  path: '/openings/mine',
});

export default function MyOpeningsPage() {
  return (
    <>
      <div className="container mx-auto px-4 pt-6 [--stage-chrome:16rem]">
        <Suspense fallback={<h1 className="text-3xl font-extrabold sm:text-5xl">My own openings</h1>}>
          <MyOpenings />
        </Suspense>
      </div>
      <AboutTool
        name="My own openings"
        path="/openings/mine"
        title="Practice the lines you really play"
        paragraphs={[
          'Paste the moves of an opening as PGN, the text format every chess site and program can export. Each way your opponent can answer becomes a line of its own, and the comments show up beside the moves while you learn.',
          'From then on it works like the other openings here. You see each move first, then play the line from memory, and it comes back after a day, a few days and a week. Your lines also appear in the timed drill and in the check of your saved games.',
          'In every position there is one move for you to remember. If your PGN gives two, the first one counts, and the page tells you which it left out.',
        ]}
        links={[
          { href: '/openings', label: 'Openings that are ready to learn' },
          { href: '/openings/practice', label: 'Repeat the lines that are due' },
          { href: '/games/check', label: 'See where your games left your lines' },
        ]}
        faqs={[
          { q: 'How do I get a PGN from Lichess or Chess.com?', a: 'In a Lichess study, open the share menu and download the study or chapter as PGN. On Chess.com, open a game or analysis, choose Share, and copy the PGN.' },
          { q: 'Can I write the moves myself?', a: 'Yes. Type them as 1. e4 e5 2. Nf3 Nc6. Put other replies in round brackets after the move they replace, and comments in curly braces.' },
          { q: 'Where are my openings kept?', a: 'In this browser. If you sign in, they are saved with your account too, so you have them on your other devices.' },
          { q: 'What happens to my progress when I change an opening?', a: 'Lines whose moves stay the same keep their progress. Lines you change start as new ones.' },
        ]}
      />
    </>
  );
}
