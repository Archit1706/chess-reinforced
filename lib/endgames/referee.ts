/** Decides what a move in an endgame drill did: kept the result, gave it away, or finished. Pure. */
import type { Chess } from 'chess.js';
import { normalizeScore } from '@/lib/analysis';
import { playoutOutcome, type Outcome, type Target } from '@/lib/lessons/playout';
import type { Reply } from '@/lib/openings/verdict';

/**
 * Where a win ends and a draw begins, in the engine's centipawns for the reader. Measured against an
 * endgame tablebase on 1100 moves from the positions in the content files, half of them with only 200 ms
 * to think: won positions scored 145 or more, drawn ones between -71 and 79, lost ones -188 or less.
 */
export const WON_CP = 110;
export const LOST_CP = -130;

/** Does the reader still have what the position promised? `reply` is the engine's view after their move. */
export function keeps(target: Target, reply: Reply): boolean {
  return target.kind === 'hold' ? !losing(reply) : -normalizeScore(reply.cp, reply.mate) >= WON_CP;
}

/** The same question on the reader's own turn, when the score is already theirs. */
export function stillThere(target: Target, reply: Reply): boolean {
  const mine = normalizeScore(reply.cp, reply.mate);
  return target.kind === 'hold' ? mine > LOST_CP : mine >= WON_CP;
}

/** Worse than a draw for the reader. */
export const losing = (reply: Reply) => -normalizeScore(reply.cp, reply.mate) <= LOST_CP;

const pieces = (game: Chess, color: 'w' | 'b') =>
  game.board().flat().flatMap((p) => (p && p.color === color && p.type !== 'k' ? [p.type] : []));

/**
 * Null while the drill goes on. `refereed` says the engine has just confirmed the reader still has the
 * result. Then only the board itself can end a drill badly: a pawn that queens or falls may well be
 * part of the plan, as when both sides queen, or a rook is given up for the last pawn.
 */
export function drillOutcome(
  game: Chess,
  startFen: string,
  target: Target,
  readerMoves: number,
  refereed: boolean
): Outcome | null {
  const reader = startFen.split(' ')[1] as 'w' | 'b';
  if (target.kind === 'promote' && !game.isGameOver() && game.turn() === reader) {
    const mine = pieces(game, reader);
    const bare = pieces(game, reader === 'w' ? 'b' : 'w').length === 0;
    if (bare && (mine.includes('q') || mine.includes('r'))) {
      return { won: true, text: 'Nothing is left to stop you.' };
    }
  }
  const outcome = playoutOutcome(game, startFen, target, readerMoves);
  if (outcome && !outcome.won && refereed && !game.isGameOver()) return null;
  return outcome;
}
