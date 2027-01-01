/** Shared with the browser, so this file must not import the opening texts. */
import type { Square } from 'chess.js';

export interface TrainerMove {
  san: string;
  from: Square;
  to: Square;
  /** Position after the move. */
  fen: string;
  /** Why it is played; only on the reader's moves. */
  note?: string;
}

export interface TrainerLine {
  /** Unique across openings; progress is stored under it. */
  id: string;
  name: string;
  plan: string;
  moves: TrainerMove[];
}

/** A line in the practice that mixes all openings. */
export interface PracticeLine extends TrainerLine {
  opening: string;
  side: 'w' | 'b';
  /** Moves (of both sides) after which a game is this opening and no other. */
  definedAt: number;
}

/** The page that drills a line. */
export function linePath(id: string): string {
  const [slug, line] = id.split('/');
  return slug.startsWith('my-') ? `/openings/mine?opening=${slug}&line=${line}` : `/openings/${slug}?line=${line}`;
}

/** Moves with numbers: "1.e4", "e5", "2.Nf3". */
export const numbered = (moves: { san: string }[]) =>
  moves.map((m, i) => (i % 2 === 0 ? `${i / 2 + 1}.${m.san}` : m.san));

/** The same for moves from the middle of a game, after `ply` others: "3...Nxe4 4.Nxe4". */
export const numberedFrom = (ply: number, moves: { san: string }[]) =>
  moves
    .map((m, i) => {
      const at = ply + i;
      if (at % 2 === 0) return `${at / 2 + 1}.${m.san}`;
      return i === 0 ? `${(at + 1) / 2}...${m.san}` : m.san;
    })
    .join(' ');
