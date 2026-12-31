/** Reading an engine line: what it wins or loses, in pieces. */
import { Chess, type Color, type Move, type PieceSymbol, type Square } from 'chess.js';

export const VALUE: Record<PieceSymbol, number> = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };
export const NAME: Record<PieceSymbol, string> = { p: 'pawn', n: 'knight', b: 'bishop', r: 'rook', q: 'queen', k: 'king' };
const ORDER: PieceSymbol[] = ['q', 'r', 'b', 'n', 'p'];
/** Later moves of a short search are guesses. */
const MAX_PLIES = 7;

export type Count = Record<PieceSymbol, number>;

export function count(fen: string, color: Color): Count {
  const pieces: Count = { p: 0, n: 0, b: 0, r: 0, q: 0, k: 0 };
  for (const c of fen.split(' ')[0]) {
    const type = c.toLowerCase();
    if (type in pieces && (c === type) === (color === 'b')) pieces[type as PieceSymbol]++;
  }
  return pieces;
}

/** Pieces `me` lost (positive) or won (negative) between two positions, even trades left out. */
export function lostBetween(start: string, end: string, me: Color): Count {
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

/** What a line costs `me`. A pawn that promotes on the way is told apart, or it would read as a lost queen. */
export function lossOn(start: string, line: Move[], me: Color): { net: Count; promoted: { mine: boolean; theirs: boolean } } {
  const net = lostBetween(start, line[line.length - 1]?.after ?? start, me);
  const promoted = { mine: false, theirs: false };
  for (const m of line) {
    if (!m.promotion) continue;
    const sign = m.color === me ? 1 : -1;
    net[m.promotion] += sign;
    net.p -= sign;
    promoted[m.color === me ? 'mine' : 'theirs'] = true;
  }
  return { net, promoted };
}

export const worth = (net: Count) => ORDER.reduce((sum, p) => sum + net[p] * VALUE[p], 0);

const list = (net: Count, sign: 1 | -1) =>
  ORDER.filter((p) => net[p] * sign > 0)
    .map((p) => {
      const n = Math.abs(net[p]);
      if (n > 1) return `${n === 2 ? 'two' : n} ${NAME[p]}s`;
      return p === 'q' ? 'the queen' : `a ${NAME[p]}`;
    })
    .join(' and ');

/** "a knight for a pawn": what was lost, or with `won` what was gained, for what. */
export function describe(net: Count, won = false): string {
  const main = list(net, won ? -1 : 1);
  const other = list(net, won ? 1 : -1);
  return other ? `${main} for ${other}` : main;
}

/** The legal start of a UCI line. */
export function playLine(fen: string, uci: string[], max = MAX_PLIES): Move[] {
  const game = new Chess(fen);
  const played: Move[] = [];
  for (const move of uci.slice(0, max)) {
    try {
      played.push(game.move({ from: move.slice(0, 2) as Square, to: move.slice(2, 4) as Square, promotion: move[4] }));
    } catch {
      break;
    }
  }
  return played;
}

/** Cut back to where no exchange is half finished. */
export function settle(line: Move[]): Move[] {
  const kept = [...line];
  while (kept.length > 0) {
    const last = kept[kept.length - 1];
    if (last.san.includes('#') || !(last.captured || last.san.includes('+'))) break;
    kept.pop();
  }
  return kept;
}
