/** What is wrong, if anything, with a move the opening line doesn't play. */
import { Chess, type Move, type PieceSymbol, type Square } from 'chess.js';
import { normalizeScore } from '@/lib/analysis';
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
/** Later moves of a short search are guesses. */
const MAX_REPLIES = 7;
const PLIES_TO_SHOW = 3;

const VALUE: Record<PieceSymbol, number> = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };
const NAME: Record<PieceSymbol, string> = { p: 'pawn', n: 'knight', b: 'bishop', r: 'rook', q: 'queen', k: 'king' };
const ORDER: PieceSymbol[] = ['q', 'r', 'b', 'n', 'p'];

type Count = Record<PieceSymbol, number>;

function count(fen: string, color: 'w' | 'b'): Count {
  const pieces: Count = { p: 0, n: 0, b: 0, r: 0, q: 0, k: 0 };
  for (const c of fen.split(' ')[0]) {
    const type = c.toLowerCase();
    if (type in pieces && (c === type) === (color === 'b')) pieces[type as PieceSymbol]++;
  }
  return pieces;
}

/** Pieces `me` lost (positive) or won (negative) between two positions, even trades left out. */
function lostBetween(start: string, end: string, me: 'w' | 'b'): Count {
  const them = me === 'w' ? 'b' : 'w';
  const [a, b, c, d] = [count(start, me), count(end, me), count(start, them), count(end, them)];
  const net = { ...a };
  for (const p of ORDER) net[p] = a[p] - b[p] - (c[p] - d[p]);
  // A knight for a bishop is an even trade too.
  while (net.n * net.b < 0) {
    const step = Math.sign(net.n);
    net.n -= step;
    net.b += step;
  }
  return net;
}

const worth = (net: Count) => ORDER.reduce((sum, p) => sum + net[p] * VALUE[p], 0);

const list = (net: Count, sign: 1 | -1) =>
  ORDER.filter((p) => net[p] * sign > 0)
    .map((p) => {
      const n = Math.abs(net[p]);
      if (n > 1) return `${n === 2 ? 'two' : n} ${NAME[p]}s`;
      return p === 'q' ? 'the queen' : `a ${NAME[p]}`;
    })
    .join(' and ');

function describe(net: Count): string {
  const gained = list(net, -1);
  return gained ? `${list(net, 1)} for ${gained}` : list(net, 1);
}

const toMove = (m: Move): VerdictMove => ({ san: m.san, from: m.from, to: m.to, fen: m.after });

/** Best play from `fen`, cut back to where no exchange is half finished. */
function settled(fen: string, pv: string[]): VerdictMove[] {
  const game = new Chess(fen);
  const played: Move[] = [];
  for (const uci of pv.slice(0, MAX_REPLIES)) {
    try {
      played.push(
        game.move({ from: uci.slice(0, 2) as Square, to: uci.slice(2, 4) as Square, promotion: uci[4] })
      );
    } catch {
      break;
    }
  }
  while (!game.isGameOver() && played.length > 0 && (played.at(-1)!.captured || played.at(-1)!.san.includes('+'))) {
    game.undo();
    played.pop();
  }
  return played.map(toMove);
}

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
