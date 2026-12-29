/** When a position played against the board counts as done. Pure, so it can be tested. */
import type { Chess } from 'chess.js';

/** `mate`: deliver checkmate. `promote`: make a queen. `clear`: take everything but the king. `hold`: don't lose for `moves` moves. */
export type Target = { kind: 'mate' | 'promote' | 'clear' } | { kind: 'hold'; moves: number };
export interface Outcome {
  won: boolean;
  text: string;
}

export function parseTarget(value: string): Target | undefined {
  const [kind, count] = value.trim().toLowerCase().split(/\s+/);
  if (kind === 'mate' || kind === 'promote' || kind === 'clear') return { kind };
  const moves = Number(count ?? 0);
  return kind === 'hold' && moves > 0 ? { kind, moves } : undefined;
}

export const targetLabel = (t: Target): string => {
  if (t.kind === 'hold') return `Hold the draw for ${t.moves} moves`;
  if (t.kind === 'clear') return 'Take everything but the king';
  return t.kind === 'mate' ? 'Checkmate the king' : 'Get a pawn to the end, and keep the new queen';
};

/** How many `piece`s (FEN letter, so its case says the colour) a position has. */
const count = (fen: string, piece: string) => fen.split(' ')[0].split(piece).length - 1;

/**
 * Null while the position is still being played. Promotion is judged after the
 * board has answered, so a queen that is taken at once doesn't count.
 */
export function playoutOutcome(game: Chess, startFen: string, target: Target, readerMoves: number): Outcome | null {
  const reader = startFen.split(' ')[1];
  const letter = (piece: string, mine: boolean) =>
    mine === (reader === 'w') ? piece.toUpperCase() : piece;
  /** Queens made since the start, so one that was there from the beginning doesn't count. */
  const newQueens = (mine: boolean) => count(game.fen(), letter('q', mine)) - count(startFen, letter('q', mine));
  if (game.isCheckmate()) {
    return game.turn() === reader
      ? { won: false, text: 'You were checkmated.' }
      : { won: true, text: `Checkmate in ${readerMoves} moves.` };
  }
  if (target.kind === 'hold') {
    if (game.isDraw()) return { won: true, text: 'That is a draw. Well held.' };
    if (newQueens(false) > 0 && game.turn() === reader) {
      return { won: false, text: 'The pawn got through.' };
    }
    return readerMoves >= target.moves && game.turn() === reader
      ? { won: true, text: `${target.moves} moves, and nothing got through. A draw.` }
      : null;
  }
  if (target.kind === 'clear') {
    const left = game.board().flat().filter((p) => p && p.color !== reader).length;
    if (left === 1 && game.turn() === reader) return { won: true, text: 'The board is clear.' };
  }
  if (game.isStalemate()) return { won: false, text: 'Stalemate: no legal move and no check, so it is a draw.' };
  if (game.isDraw()) return { won: false, text: 'That is a draw, and this position was winning.' };
  if (target.kind === 'promote') {
    if (newQueens(true) > 0) return game.turn() === reader ? { won: true, text: 'A new queen.' } : null;
    if (count(game.fen(), letter('p', true)) === 0) return { won: false, text: 'Your last pawn is gone.' };
  }
  return null;
}
