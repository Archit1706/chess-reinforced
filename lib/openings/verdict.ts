/** What is wrong, if anything, with a move the opening line doesn't play. */
import { Chess, type Move, type PieceSymbol, type Square } from 'chess.js';
import { normalizeScore } from '@/lib/analysis';
import { describe, lostBetween, playLine, settle, worth } from '@/lib/material';
import { analyzePosition, initEngine } from '@/lib/stockfish';

export interface VerdictMove {
  san: string;
  from: Square;
  to: Square;
  fen: string;
}

export interface Verdict {
  /** `fine` is as good as the line's move, give or take. */
  kind: 'fine' | 'weaker' | 'bad';
  /** "a pawn", "a knight for a pawn". Only when the reply really wins it. */
  loses?: string;
  allowsMate?: boolean;
  /** The move and what follows, as far as it takes to see the point. */
  line: VerdictMove[];
}

/** A search result for the side to move. */
export interface Reply {
  cp: number;
  mate?: number;
  /** Best play, as UCI moves. */
  pv: string[];
}
export type Evaluate = (fen: string) => Promise<Reply | null>;

/** Smaller differences are a matter of taste, or of how deep the engine looked. */
const FINE_CP = 60;
const BAD_CP = 150;
/** Losing material counts as bad sooner, unless there is something to show for it. */
const BAD_WITH_MATERIAL_CP = 90;
/** Beyond this a position is simply won or lost. */
const DECIDED_CP = 1000;
const PLIES_TO_SHOW = 3;

const toMove = (m: Move): VerdictMove => ({ san: m.san, from: m.from, to: m.to, fen: m.after });
const settled = (fen: string, pv: string[]) => settle(playLine(fen, pv)).map(toMove);

const clamp = (cp: number) => Math.max(-DECIDED_CP, Math.min(DECIDED_CP, cp));
const score = ({ cp, mate }: Reply) => clamp(normalizeScore(cp, mate));

interface Question {
  /** Position before the opponent's last move, so a recapture that was missed counts as a loss. */
  since: string;
  /** Position the reader moved in. */
  fen: string;
  move: { from: Square; to: Square; promotion?: PieceSymbol };
  /** Position after the line's own move. */
  bookFen: string;
}

/** Null when the engine has no answer. */
export async function judge({ since, fen, move, bookFen }: Question, evaluate: Evaluate): Promise<Verdict | null> {
  const game = new Chess(fen);
  const me = game.turn();
  const first = toMove(game.move(move));
  if (game.isGameOver()) return { kind: game.isCheckmate() ? 'fine' : 'weaker', line: [first] };

  const theirs = await evaluate(first.fen);
  if (!theirs) return null;
  const book = new Chess(bookFen);
  const bookReply = book.isCheckmate() ? { cp: -DECIDED_CP, pv: [] } : await evaluate(bookFen);
  if (!bookReply) return null;

  // Both scores are the opponent's, so a higher one after the reader's move is a loss.
  const loss = score(theirs) - score(bookReply);
  if (loss < FINE_CP) return { kind: 'fine', line: [first] };

  const replies = settled(first.fen, theirs.pv);
  if (theirs.mate && theirs.mate > 0) {
    return { kind: 'bad', allowsMate: true, line: [first, ...replies] };
  }

  const end = replies.at(-1)?.fen ?? first.fen;
  const net = lostBetween(since, end, me);
  const bookEnd = settled(bookFen, bookReply.pv).at(-1)?.fen ?? bookFen;
  const lost = worth(net) >= 1 && worth(net) > worth(lostBetween(since, bookEnd, me));
  // Still clearly better: it missed something, but didn't lose anything.
  const stillGood = score(theirs) <= -100;
  const bad = !stillGood && loss >= (lost ? BAD_WITH_MATERIAL_CP : BAD_CP);
  if (!bad || !lost) {
    return { kind: bad ? 'bad' : 'weaker', line: [first, ...replies.slice(0, PLIES_TO_SHOW)] };
  }

  // The engine's line goes on; stop where the loss is on the board.
  const loses = describe(net);
  const seen = replies.findIndex((r) => describe(lostBetween(since, r.fen, me)) === loses);
  return { kind: 'bad', loses, line: [first, ...replies.slice(0, seen + 1)] };
}

const DEPTH = 14;
const MAX_MS = 1500;
const known = new Map<string, Reply>();

/** Stockfish at full strength. Null when it can't run in this browser. */
export const askStockfish: Evaluate = async (fen) => {
  const seen = known.get(fen);
  if (seen) return seen;
  if (!(await initEngine())) return null;
  const { bestMove, evaluation, mate, pv } = await analyzePosition(fen, DEPTH, 1, MAX_MS);
  if (!bestMove || pv.length === 0) return null;
  const reply = { cp: evaluation, mate, pv };
  known.set(fen, reply);
  return reply;
};
