import { AboutTool } from '@/components/seo/AboutTool';
import { pageMetadata } from '@/lib/seo';

export const metadata = pageMetadata({
  title: 'Chess Coordinates Trainer: Learn the Squares',
  description:
    'Learn chess board coordinates with a free 30-second drill. Find squares from a1 to h8 as White or Black, beat your best score and read notation faster.',
  path: '/coordinates',
});

export default function CoordinatesLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      {children}
      <AboutTool
        name="Coordinates trainer"
        path="/coordinates"
        title="How the squares are named"
        paragraphs={[
          'Files, the columns, run from a to h starting at White’s left. Ranks, the rows, run from 1 to 8 starting at White’s side. A square is its file and then its rank, so e4 is the fourth square up on the e-file.',
          'A few rounds a day is enough. Once the names are automatic, lessons, books and videos become much easier to follow.',
        ]}
        links={[
          { href: '/lessons/chess-notation/algebraic-notation', label: 'How to read chess notation' },
          { href: '/guides/how-to-set-up-a-chess-board', label: 'How to set up a chess board' },
          { href: '/guides/chess-terms', label: 'Chess terms explained' },
        ]}
        faqs={[
          { q: 'Is a1 a light or a dark square?', a: 'Dark. h1, in the right-hand corner for White, is light.' },
          { q: 'How do I remember the squares faster?', a: 'Learn a few landmarks first: the corners, and e4, d4, e5 and d5 in the center. Then count from the nearest one.' },
        ]}
      />
    </>
  );
}
