/** Where a finished game left the openings in the trainer. */
import { Chess, type Move } from 'chess.js';
import type { PracticeLine, TrainerMove } from './types';

/** The player's own move off a line. */
export interface Slip {
  kind: 'slip';
  line: PracticeLine;
  /** Moves played before it. */
  ply: number;
  played: Move;
  wanted: TrainerMove;
  /** Position it was played in, and the one before the opponent's last move. */
  fen: string;
  since: string;
}

export type GameCheck =
  | Slip
  | { kind: 'opponent'; line: PracticeLine; ply: number; played: Move; expected: string[] }
  /** The line, or the game, ended first. */
  | { kind: 'followed'; line: PracticeLine; ply: number }
  /** Not an opening from the trainer. */
  | { kind: 'other' };

/** The position without move counters, so another move order still finds it. */
const key = (fen: string) => fen.split(' ').slice(0, 3).join(' ');

export type Book = Map<string, { line: PracticeLine; at: number }[]>;

/** Every position from which on a line is recognisably that opening. */
export function openingBook(lines: PracticeLine[], side: 'w' | 'b'): Book {
  const book: Book = new Map();
  for (const line of lines) {
    if (line.side !== side) continue;
    line.moves.forEach((move, i) => {
      if (i + 1 < line.definedAt) return;
      const k = key(move.fen);
      book.set(k, [...(book.get(k) ?? []), { line, at: i + 1 }]);
    });
  }
  return book;
}

/** Judged from the last position the game shares with a line, so a transposition is no slip. */
export function checkGame(moves: Move[], side: 'w' | 'b', book: Book): GameCheck {
  let ply = moves.length;
  while (ply > 0 && !book.has(key(moves[ply - 1].after))) ply--;
  if (ply === 0) return { kind: 'other' };

  const here = book.get(key(moves[ply - 1].after))!;
  const ahead = here.filter(({ line, at }) => at < line.moves.length);
  const played = moves[ply];
  if (!played || ahead.length === 0) return { kind: 'followed', line: here[0].line, ply };

  const { line, at } = ahead[0];
  if (played.color !== side) {
    return { kind: 'opponent', line, ply, played, expected: [...new Set(ahead.map((a) => a.line.moves[a.at].san))] };
  }
  return { kind: 'slip', line, ply, played, wanted: line.moves[at], fen: played.before, since: moves[ply - 1].before };
}

/** The moves of a saved game; none if it can't be read. */
export function movesOf(pgn: string): Move[] {
  try {
    const game = new Chess();
    game.loadPgn(pgn);
    return game.history({ verbose: true });
  } catch {
    return [];
  }
}

export interface RepeatedSlip<G> {
  slip: Slip;
  games: G[];
}

/** The same slip in several games counts as one, most frequent first. */
export function groupSlips<G>(checked: { game: G; check: GameCheck }[]): RepeatedSlip<G>[] {
  const groups = new Map<string, RepeatedSlip<G>>();
  for (const { game, check } of checked) {
    if (check.kind !== 'slip') continue;
    const k = `${key(check.fen)} ${check.played.san}`;
    const group = groups.get(k);
    if (group) group.games.push(game);
    else groups.set(k, { slip: check, games: [game] });
  }
  return [...groups.values()].sort((a, b) => b.games.length - a.games.length);
}

/** Opens the trainer on this line. */
export const drillPath = (line: { id: string }) => {
  const [slug, id] = line.id.split('/');
  return `/openings/${slug}?line=${id}`;
};
