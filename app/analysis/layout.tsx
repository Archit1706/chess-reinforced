import { AboutTool } from '@/components/seo/AboutTool';
import { pageMetadata } from '@/lib/seo';

export const metadata = pageMetadata({
  title: 'Chess Analysis Board: Find the Best Move',
  description:
    'Set up any chess position or paste a FEN and get the best move from Stockfish, with the evaluation and the line behind it. Free, right in your browser.',
  path: '/analysis',
});

export default function AnalysisLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      {children}
      <AboutTool
        name="Analysis board"
        path="/analysis"
        title="Ask the engine about any position"
        paragraphs={[
          'Place the pieces by hand or paste a FEN, choose whose turn it is, and ask for the best move. You get the move as an arrow, a score, and the line the engine expects, which you can play out on the board.',
          'Try to decide on your own move first. Comparing it with the engine’s is where the learning happens.',
        ]}
        links={[
          { href: '/lessons/chess-notation/algebraic-notation', label: 'How to read chess notation' },
          { href: '/guides/chess-tactics', label: 'Chess tactics to look for' },
          { href: '/play', label: 'Play a game and have it reviewed' },
        ]}
        faqs={[
          { q: 'What is a FEN?', a: 'A FEN is one line of text that describes a chess position: where the pieces are, whose move it is, and castling rights. Most chess sites let you copy it.' },
          { q: 'What does +1.5 mean?', a: 'White is better by about one and a half pawns. A minus sign means Black is better, and M3 means checkmate in three moves.' },
          { q: 'Can I use this during a game?', a: 'Not in a game against another person. Engine help is cheating everywhere people play each other. Use it afterwards to learn.' },
        ]}
      />
    </>
  );
}
