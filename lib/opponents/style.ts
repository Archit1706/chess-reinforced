/**
 * How each opponent plays. The engine proposes moves with scores and says which one its level would
 * play; a style may swap that for another move that is about as good. So the level sets the strength
 * and the style only the taste. Pure: chance comes in as an argument.
 */
import { Chess, type Color, type Move, type Square } from 'chess.js';
import { VALUE } from '@/lib/material';
import type { MoveAnalysis } from '@/types/chess';
import type { OpponentId } from './cast';

/** First moves each one likes, as whole lines. It follows them while the game does. */
export const BOOK: Record<OpponentId, { w: string[]; b: string[] }> = {
  classic: { w: [], b: [] },
  blaze: {
    w: [
      'e4 e5 f4 exf4 Nf3 g5 Bc4',
      'e4 e5 f4 d5 exd5',
      'e4 e5 f4 Bc5 Nf3',
      'e4 c5 d4 cxd4 c3 dxc3 Nxc3',
      'e4 e6 d4 d5 Nc3',
      'e4 c6 d4 d5 e5',
      'e4 d5 exd5 Qxd5 Nc3',
    ],
    b: ['e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 g6', 'e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 d5 exd5 Na5', 'd4 Nf6 c4 c5 d5 b5', 'd4 f5'],
  },
  boulder: {
    w: ['d4 d5 Bf4 Nf6 e3 e6 Nf3 c5 c3', 'd4 Nf6 Bf4 g6 e3 Bg7 Nf3 O-O Be2', 'd4 d5 Bf4 c5 e3 Nc6 c3'],
    b: ['e4 c6 d4 d5 e5 Bf5', 'e4 c6 d4 d5 exd5 cxd5', 'e4 c6 Nf3 d5', 'd4 d5 c4 e6 Nc3 Nf6 Bg5 Be7', 'd4 d5 Bf4 Nf6 e3 e6', 'd4 d5 Nf3 Nf6'],
  },
  barter: {
    w: ['e4 e5 Nf3 Nc6 Bb5 a6 Bxc6 dxc6 O-O', 'e4 e6 d4 d5 exd5 exd5', 'e4 c6 d4 d5 exd5 cxd5', 'e4 d5 exd5 Qxd5 Nc3'],
    b: ['e4 e5 Nf3 Nf6 Nxe5 d6 Nf3 Nxe4', 'e4 d5 exd5 Qxd5', 'd4 d5 c4 dxc4', 'd4 d5 Nf3 Nf6'],
  },
  duchess: {
    w: ['e4 e5 Qh5 Nc6 Bc4 g6 Qf3', 'e4 e5 Qh5 Nf6 Qxe5', 'e4 e5 Qh5 d6 Bc4', 'e4 c5 Qh5', 'e4 e6 Qe2', 'e4 d5 exd5 Qxd5 Nc3'],
    b: ['e4 d5 exd5 Qxd5 Nc3 Qa5', 'e4 e5 Nf3 Qf6', 'e4 e5 Bc4 Qh4', 'd4 d5 c4 dxc4', 'd4 e6 e4 Qh4', 'd4 c5 dxc5 Qa5'],
  },
  gallop: {
    w: ['Nf3 d5 Nc3', 'Nf3 Nf6 Nc3', 'Nc3 d5 e4', 'Nc3 e5 Nf3', 'e4 e5 Nf3 Nc6 Nc3 Nf6'],
    b: ['e4 Nf6 e5 Nd5', 'e4 Nf6 Nc3 d5', 'd4 Nf6 c4 Nc6', 'd4 Nf6 Nf3 Nc6', 'e4 Nc6 d4 e5'],
  },
  trample: {
    w: ['e4 e6 d4 d5 e5 c5 c3', 'e4 c6 d4 d5 e5 Bf5 g4', 'd4 Nf6 c4 g6 Nc3 Bg7 e4 d6 f4', 'c4 e5 g3 Nf6 Bg2', 'd4 d5 c4 e6 c5'],
    b: ['d4 Nf6 c4 g6 Nc3 Bg7 e4 d6 Nf3 O-O Be2 e5', 'e4 e6 d4 d5 e5 c5', 'e4 g6 d4 Bg7 Nc3 d6', 'd4 f5'],
  },
};

/** The position without its move counters. */
export const positionKey = (fen: string) => fen.split(' ').slice(0, 4).join(' ');

const books = new Map<OpponentId, Map<string, string[]>>();

function bookOf(id: OpponentId): Map<string, string[]> {
  const known = books.get(id);
  if (known) return known;
  const book = new Map<string, string[]>();
  for (const color of ['w', 'b'] as const) {
    for (const line of BOOK[id][color]) {
      const game = new Chess();
      for (const san of line.split(' ')) {
        const own = game.turn() === color;
        const move = game.move(san);
        if (!own) continue;
        const key = positionKey(move.before);
        const moves = book.get(key) ?? [];
        if (!moves.includes(move.lan)) book.set(key, [...moves, move.lan]);
      }
    }
  }
  books.set(id, book);
  return book;
}

/** A favourite move (UCI) here, or null. `rand` is 0..1. */
export function bookMove(id: OpponentId, fen: string, rand: number): string | null {
  const moves = bookOf(id).get(positionKey(fen));
  return moves ? moves[Math.min(moves.length - 1, Math.floor(rand * moves.length))] : null;
}

const other = (c: Color): Color => (c === 'w' ? 'b' : 'w');
const file = (s: Square) => s.charCodeAt(0) - 97;
/** 1 is the player's own back rank, 8 the far end. */
const rank = (s: Square, c: Color) => (c === 'w' ? +s[1] : 9 - +s[1]);
const distance = (a: Square, b: Square) => Math.max(Math.abs(file(a) - file(b)), Math.abs(+a[1] - +b[1]));

function pieces(game: Chess, color: Color) {
  return game.board().flat().flatMap((p) => (p && p.color === color ? [p] : []));
}

/** Everything a style may care about in one move. */
function read(move: Move) {
  const after = new Chess(move.after);
  const me = move.color;
  const them = other(me);
  const king = pieces(after, them).find((p) => p.type === 'k')!.square;
  const ownKing = pieces(after, me).find((p) => p.type === 'k')!.square;
  /** Enemy pieces the moved piece now attacks. */
  const targets = pieces(after, them).filter((p) => after.attackers(p.square, me).includes(move.to));
  return {
    me,
    after,
    king,
    ownKing,
    targets,
    check: after.isCheck(),
    castles: move.san.startsWith('O-O'),
    defended: after.attackers(move.to, me).length > 0,
    attacked: after.attackers(move.to, them).length > 0,
    closer: distance(move.from, king) - distance(move.to, king),
    ahead: rank(move.to, me) - rank(move.from, me),
    fullMove: +move.before.split(' ')[5],
    queens: pieces(after, them).some((p) => p.type === 'q') && pieces(after, me).some((p) => p.type === 'q'),
  };
}

type Facts = ReturnType<typeof read>;

const evenTrade = (m: Move) => m.captured !== undefined && Math.abs(VALUE[m.captured] - VALUE[m.piece]) <= 1;

/** How much each one likes a move, in centipawns it would give up for it. */
const TASTE: Record<Exclude<OpponentId, 'classic'>, (m: Move, f: Facts) => number> = {
  blaze: (m, f) =>
    (f.check ? 40 : 0) +
    (m.piece !== 'k' && m.piece !== 'p' ? Math.max(-2, Math.min(3, f.closer)) * 14 : 0) +
    (m.piece === 'p' && Math.abs(file(m.to) - file(f.king)) <= 1 && f.fullMove > 6 ? 25 : 0) +
    (distance(m.to, f.king) <= 2 ? 20 : 0) -
    (m.captured === 'q' && m.piece === 'q' ? 90 : 0) -
    (evenTrade(m) && m.piece !== 'p' ? 35 : 0),
  boulder: (m, f) =>
    (f.castles ? 80 : 0) +
    (f.defended ? 15 : -20) +
    (m.piece === 'p' && m.captured ? -40 : 0) +
    (m.piece === 'p' && Math.abs(file(m.to) - file(f.ownKing)) <= 1 && rank(f.ownKing, f.me) === 1 && f.fullMove > 5 ? -45 : 0) +
    (m.piece !== 'p' && rank(m.to, f.me) > 4 && !m.captured ? -20 : 0) +
    (m.piece === 'p' && rank(m.to, f.me) === 3 ? 20 : 0) +
    (m.piece === 'k' && !f.castles && f.fullMove < 25 ? -60 : 0),
  barter: (m, f) =>
    (evenTrade(m) ? (m.piece === 'q' ? 100 : m.piece === 'p' ? 10 : 70) : 0) +
    (!m.captured && f.defended && f.targets.some((t) => t.type === m.piece && t.type !== 'p' && t.type !== 'k')
      ? m.piece === 'q' ? 60 : 40
      : 0) +
    (m.piece === 'k' && !f.queens && f.ahead > 0 ? 30 : 0),
  duchess: (m, f) =>
    (m.piece === 'q'
      ? (rank(m.from, f.me) === 1 && f.fullMove <= 12 ? 70 : 15) + Math.min(3, f.targets.length) * 12 + (f.check ? 20 : 0)
      : 0) - (m.piece === 'q' && m.captured === 'q' ? 90 : 0),
  gallop: (m, f) =>
    (m.piece === 'n'
      ? 25 +
        (rank(m.from, f.me) === 1 ? 20 : 0) +
        (f.targets.filter((t) => t.type !== 'p').length >= 2 ? 60 : 0) +
        (f.defended && rank(m.to, f.me) >= 5 ? 20 : 0) -
        (rank(m.to, f.me) === 1 ? 45 : 0)
      : 0) -
    (m.piece === 'n' && (m.captured === 'b' || m.captured === 'n') ? 70 : 0) +
    (m.captured === 'n' && m.piece === 'b' ? 30 : 0),
  trample: (m, f) =>
    m.piece === 'p'
      ? 25 + (m.captured ? -25 : 0) + Math.max(0, rank(m.to, f.me) - 3) * 14 + (f.targets.some((t) => t.type !== 'p') ? 25 : 0)
      : 0,
};

/** Going back to an earlier position: a taste must not make it shuffle a won game into a draw. */
const REPEAT = -80;

export function tasteFor(id: OpponentId, move: Move, seen: ReadonlySet<string>): number {
  if (id === 'classic') return 0;
  return TASTE[id](move, read(move)) + (seen.has(positionKey(move.after)) ? REPEAT : 0);
}

/** The full-strength search whose moves a style chooses from. */
export const STYLE_SEARCH = { depth: 10, moves: 8, maxMs: 350 };

/** The most it gives up against its level's own move, and the most it gains, so its strength stays put. */
const MAX_GIVEN_CP = 45;
const MAX_GAINED_CP = 45;
/** Clearly ahead, it gives up next to nothing: a style shouldn't stop it from finishing the game. */
const WINNING_CP = 250;
const MAX_GIVEN_WINNING_CP = 10;

/**
 * The move to play: `chosen` is what the level would play, `lines` the engine's best moves. Mates, and
 * moves the engine gave no score for, are left alone.
 */
export function pickStyled(
  id: OpponentId,
  fen: string,
  chosen: string,
  lines: MoveAnalysis[],
  seen: ReadonlySet<string>
): string {
  const base = lines.find((l) => l?.move === chosen);
  if (id === 'classic' || !base || base.mate !== undefined) return chosen;
  const legal = new Map(new Chess(fen).moves({ verbose: true }).map((m) => [m.lan, m]));
  const maxGiven = base.evaluation >= WINNING_CP ? MAX_GIVEN_WINNING_CP : MAX_GIVEN_CP;
  let best = chosen;
  let bestValue = -Infinity;
  for (const line of lines) {
    if (!line || line.mate !== undefined) continue;
    const move = legal.get(line.move);
    const given = base.evaluation - line.evaluation;
    if (!move || given > maxGiven || given < -MAX_GAINED_CP) continue;
    const value = tasteFor(id, move, seen) - Math.max(0, given);
    if (value > bestValue || (value === bestValue && line.move === chosen)) {
      best = line.move;
      bestValue = value;
    }
  }
  return best;
}

/** The same taste for the small built-in engine, which adds it to its own scores. */
export function localTaste(id: OpponentId, fen: string, seen: ReadonlySet<string>): ((uci: string) => number) | undefined {
  if (id === 'classic') return undefined;
  const legal = new Map(new Chess(fen).moves({ verbose: true }).map((m) => [m.lan, m]));
  return (uci) => {
    const move = legal.get(uci);
    return move ? Math.min(MAX_GIVEN_CP, tasteFor(id, move, seen)) : 0;
  };
}
