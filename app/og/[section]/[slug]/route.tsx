import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { ImageResponse } from 'next/og';
import { Chess } from 'chess.js';
import { BOARD_DARK, BOARD_LIGHT } from '@/lib/board-theme';
import { studyGames } from '@/lib/famous-games/catalog';
import { guides } from '@/lib/guides';
import { catalog, findLesson } from '@/lib/lessons/catalog';
import { parseChessBlock } from '@/lib/lessons/blocks';
import { framesFromMoves } from '@/lib/lessons/line';
import { PIECE_IMAGES } from '@/lib/og-pieces';
import { openingLines, openings } from '@/lib/openings/lines';
import { puzzlesForTheme } from '@/lib/puzzles/collections';
import { endgames } from '@/prisma/content/endgames';
import { puzzleThemes } from '@/prisma/content/puzzle-themes';

/** Share images, drawn at build time: the page's title beside a board from that page. */
export const dynamic = 'force-static';
export const dynamicParams = false;

interface Card {
  title: string;
  kicker: string;
  fen: string;
}

/** The first board on the page that shows more than the starting position. */
function boardFrom(content: string): string {
  const start = new Chess().fen();
  for (const [, body] of content.matchAll(/^```chess\n([\s\S]*?)^```/gm)) {
    const { fen, moves } = parseChessBlock(body);
    if (moves) return framesFromMoves(fen, moves).at(-1) ?? start;
    if (fen) return fen;
  }
  return start;
}

const cards: Record<string, Record<string, () => Card>> = {
  guides: Object.fromEntries(
    guides.map((g) => [g.slug, () => ({ title: g.title, kicker: 'Chess guide', fen: boardFrom(g.content) })])
  ),
  lessons: Object.fromEntries(
    catalog.flatMap((m) =>
      m.lessons.map((l) => [
        l.slug,
        () => ({ title: l.title, kicker: 'Free chess lesson', fen: boardFrom(findLesson(l.slug)?.content ?? '') }),
      ])
    )
  ),
  openings: Object.fromEntries(
    openings.map((o) => [
      o.slug,
      () => ({ title: o.name, kicker: 'Opening trainer', fen: openingLines(o)[0].moves.at(-1)?.fen ?? new Chess().fen() }),
    ])
  ),
  endgames: Object.fromEntries(
    endgames.map((e) => [e.slug, () => ({ title: e.name, kicker: 'Endgame trainer', fen: e.positions[0].fen })])
  ),
  study: Object.fromEntries(
    studyGames.map((g) => [
      g.id,
      () => {
        const game = new Chess();
        game.loadPgn(g.pgn);
        return { title: g.name, kicker: `${g.event}, ${g.year}`, fen: game.fen() };
      },
    ])
  ),
  puzzles: Object.fromEntries(
    puzzleThemes.map((t) => [
      t.slug,
      () => ({ title: `${t.name} puzzles`, kicker: 'Your move', fen: puzzlesForTheme(t.theme)[0].fen }),
    ])
  ),
};

export const generateStaticParams = () =>
  Object.entries(cards).flatMap(([section, all]) => Object.keys(all).map((slug) => ({ section, slug })));

const SQUARE = 68;
const font = (file: string) => readFile(path.join(process.cwd(), 'assets/fonts', file));

export async function GET(_: Request, { params }: { params: Promise<{ section: string; slug: string }> }) {
  const { section, slug } = await params;
  const card = cards[section]?.[slug]?.();
  if (!card) return new Response('Not found', { status: 404 });

  const [display, body] = await Promise.all([
    font('HeptaSlab-ExtraBold.ttf'),
    font('SchibstedGrotesk-Medium.ttf'),
  ]);
  const squares = new Chess(card.fen, { skipValidation: true }).board().flat();
  const longestWord = Math.max(...card.title.split(' ').map((w) => w.length));
  // Fit the longest word to the column, and long titles to five lines.
  const size = Math.min(92, Math.floor(760 / longestWord), card.title.length > 34 ? 60 : 92);

  return new ImageResponse(
    (
      <div style={{ display: 'flex', width: '100%', height: '100%', background: '#2740cf', color: '#fff', padding: 43 }}>
        <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', width: 530, padding: '16px 40px 8px 21px' }}>
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <div style={{ fontFamily: 'Body', fontSize: 30, marginBottom: 20 }}>{card.kicker}</div>
            <div style={{ fontFamily: 'Display', fontSize: size, lineHeight: 1, letterSpacing: '-0.035em' }}>{card.title}</div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', fontFamily: 'Display', fontSize: 28, letterSpacing: '-0.03em', color: '#ffc93c' }}>
            Chess Reinforced
          </div>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', width: SQUARE * 8, height: SQUARE * 8, marginLeft: 'auto' }}>
          {squares.map((piece, i) => (
            <div
              key={i}
              style={{
                display: 'flex',
                width: SQUARE,
                height: SQUARE,
                background: (Math.floor(i / 8) + i) % 2 ? BOARD_DARK : BOARD_LIGHT,
              }}
            >
              {piece && (
                // eslint-disable-next-line @next/next/no-img-element
                <img alt="" width={SQUARE} height={SQUARE} src={PIECE_IMAGES[piece.color + piece.type.toUpperCase()]} />
              )}
            </div>
          ))}
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
      fonts: [
        { name: 'Display', data: display, weight: 800 },
        { name: 'Body', data: body, weight: 500 },
      ],
    }
  );
}
