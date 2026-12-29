/**
 * A game between two people on one device, with an optional clock.
 *
 * Every function is pure: it takes the game and the time now (in ms, from any
 * steadily rising clock) and returns the next game. The position is always
 * replayed through chess.js, which decides what is legal and when it's over.
 */

import { Chess, type Color, type Move, type PieceSymbol, type Square } from 'chess.js';

export interface TimeControl {
  minutes: number;
  /** Seconds added after each move. */
  increment: number;
}

/** How two people share the screen. */
export type Seating = 'beside' | 'pass' | 'across';

export interface Setup {
  names: Record<Color, string>;
  /** `null` plays without a clock. */
  time: TimeControl | null;
  seating: Seating;
}

export type EndReason =
  | 'checkmate'
  | 'stalemate'
  | 'repetition'
  | 'fifty moves'
  | 'material'
  | 'time'
  | 'time, no mate'
  | 'resignation'
  | 'agreement';

export interface Result {
  winner: Color | null;
  reason: EndReason;
}

type Clocks = Record<Color, number>;

export interface FriendGame {
  setup: Setup;
  moves: Move[];
  /** Time left at the start of each turn: `clocks[n]` is after n moves. Empty without a clock. */
  clocks: Clocks[];
  /** Time used in this turn before the clock last stopped. */
  used: number;
  /** When the clock last started; `null` while it stands still. */
  since: number | null;
  result: Result | null;
}

export const DEFAULT_SETUP: Setup = {
  names: { w: 'White', b: 'Black' },
  time: { minutes: 10, increment: 0 },
  seating: 'beside',
};

export const other = (color: Color): Color => (color === 'w' ? 'b' : 'w');

export function newGame(setup: Setup): FriendGame {
  const ms = (setup.time?.minutes ?? 0) * 60_000;
  return { setup, moves: [], clocks: setup.time ? [{ w: ms, b: ms }] : [], used: 0, since: null, result: null };
}

export const turnOf = (game: FriendGame): Color => (game.moves.length % 2 === 0 ? 'w' : 'b');

/** Time left for `color`, never below zero. */
export function timeLeft(game: FriendGame, color: Color, now: number): number {
  const start = game.clocks[game.moves.length]?.[color] ?? 0;
  if (color !== turnOf(game)) return start;
  const running = game.since === null ? 0 : Math.max(0, now - game.since);
  return Math.max(0, start - game.used - running);
}

/** Started, not over, and the clock stands still. */
export const isPaused = (game: FriendGame): boolean =>
  game.setup.time !== null && !game.result && game.moves.length > 0 && game.since === null;

export function pause(game: FriendGame, now: number): FriendGame {
  if (game.since === null) return game;
  return { ...game, used: game.used + Math.max(0, now - game.since), since: null };
}

export function resume(game: FriendGame, now: number): FriendGame {
  return isPaused(game) ? { ...game, since: now } : game;
}

export function finish(game: FriendGame, result: Result, now: number): FriendGame {
  return game.result ? game : { ...pause(game, now), result };
}

/**
 * Whether `color` could still give mate, however badly the other side plays.
 * Decides if running out of time loses or only draws.
 */
export function canMate(chess: Chess, color: Color): boolean {
  const pieces = chess.board().flat().filter((p) => p !== null);
  const mine = pieces.filter((p) => p.color === color && p.type !== 'k');
  const theirs = pieces.filter((p) => p.color !== color && p.type !== 'k');
  if (mine.length === 0) return false;
  if (mine.some((p) => p.type === 'p' || p.type === 'r' || p.type === 'q')) return true;
  if (mine.some((p) => p.type === 'n')) {
    return mine.length > 1 || theirs.some((p) => p.type !== 'q');
  }
  // Bishops only: a mate needs something to stand on the squares they can't reach.
  const all = [...mine, ...theirs];
  const shades = new Set(all.filter((p) => p.type === 'b').map((p) => chess.squareColor(p.square)));
  return shades.size > 1 || all.some((p) => p.type === 'p' || p.type === 'n');
}

const position = (game: FriendGame): Chess => new Chess(game.moves.at(-1)?.after);

/** Ends the game if the player to move has no time left. */
export function checkTime(game: FriendGame, now: number): FriendGame {
  if (!game.setup.time || game.result || game.since === null) return game;
  const turn = turnOf(game);
  if (timeLeft(game, turn, now) > 0) return game;
  return finish(
    game,
    canMate(position(game), other(turn))
      ? { winner: other(turn), reason: 'time' }
      : { winner: null, reason: 'time, no mate' },
    now
  );
}

function boardResult(chess: Chess): Result | null {
  if (chess.isCheckmate()) return { winner: other(chess.turn()), reason: 'checkmate' };
  if (chess.isStalemate()) return { winner: null, reason: 'stalemate' };
  if (chess.isInsufficientMaterial()) return { winner: null, reason: 'material' };
  if (chess.isThreefoldRepetition()) return { winner: null, reason: 'repetition' };
  if (chess.isDraw()) return { winner: null, reason: 'fifty moves' };
  return null;
}

function replay(moves: string[]): Chess {
  const chess = new Chess();
  for (const san of moves) chess.move(san);
  return chess;
}

/**
 * Makes a move and presses the clock. Returns `null` for an illegal move, or
 * the finished game when the time was already up.
 */
export function play(
  game: FriendGame,
  move: { from: Square; to: Square; promotion?: PieceSymbol },
  now: number
): FriendGame | null {
  if (game.result || isPaused(game)) return null;
  const timed = checkTime(game, now);
  if (timed.result) return timed;

  const chess = replay(game.moves.map((m) => m.san));
  let made: Move;
  try {
    made = chess.move(move);
  } catch {
    return null;
  }

  const { time } = game.setup;
  const mover = made.color;
  const clocks = time
    ? [
        ...game.clocks,
        {
          ...game.clocks[game.moves.length],
          // White's first move starts the clock, so it costs nothing and earns nothing.
          [mover]: timeLeft(game, mover, now) + (game.moves.length > 0 ? time.increment * 1000 : 0),
        },
      ]
    : [];
  const result = boardResult(chess);
  return {
    ...game,
    moves: [...game.moves, made],
    clocks,
    used: 0,
    since: time && !result ? now : null,
    result,
  };
}

/** Undoes the last move. Both clocks go back to the start of that turn. */
export function takeBack(game: FriendGame, now: number): FriendGame {
  if (game.result || game.moves.length === 0) return game;
  const moves = game.moves.slice(0, -1);
  const runs = game.since !== null && moves.length > 0;
  return { ...game, moves, clocks: game.clocks.slice(0, -1), used: 0, since: runs ? now : null };
}

/** Same people and settings, other colours. */
export function rematch({ setup }: FriendGame): FriendGame {
  const { w, b } = setup.names;
  // "White" and "Black" name the pieces, not the people.
  const named = w !== DEFAULT_SETUP.names.w || b !== DEFAULT_SETUP.names.b;
  return newGame({ ...setup, names: named ? { w: b, b: w } : setup.names });
}

export function resultText(game: FriendGame): { title: string; detail: string } | null {
  if (!game.result) return null;
  const { winner, reason } = game.result;
  const { names } = game.setup;
  if (winner) {
    const detail = {
      checkmate: 'By checkmate',
      time: `${names[other(winner)]} ran out of time`,
      resignation: `${names[other(winner)]} resigned`,
    }[reason as 'checkmate' | 'time' | 'resignation'];
    return { title: `${names[winner]} wins`, detail };
  }
  const detail = {
    stalemate: 'By stalemate',
    repetition: 'Same position three times',
    'fifty moves': 'Fifty moves without a capture or pawn move',
    material: 'Not enough pieces left to give mate',
    'time, no mate': `${names[turnOf(game)]} ran out of time, but ${names[other(turnOf(game))]} couldn’t give mate`,
    agreement: 'By agreement',
  }[reason as Exclude<EndReason, 'checkmate' | 'time' | 'resignation'>];
  return { title: 'Draw', detail };
}

export const timeLabel = (time: TimeControl | null): string =>
  time ? `${time.minutes}+${time.increment}` : 'No clock';

/** "9:05", "1:02:03", and tenths in the last twenty seconds. */
export function formatClock(ms: number): string {
  if (ms < 20_000) return `0:${(Math.floor(ms / 100) / 10).toFixed(1).padStart(4, '0')}`;
  const total = Math.floor(ms / 1000);
  const [h, m, s] = [Math.floor(total / 3600), Math.floor((total % 3600) / 60), total % 60];
  const two = (n: number) => String(n).padStart(2, '0');
  return h > 0 ? `${h}:${two(m)}:${two(s)}` : `${m}:${two(s)}`;
}

export function toPgn(game: FriendGame, date: Date): string {
  const chess = replay(game.moves.map((m) => m.san));
  const { setup, result } = game;
  const score = !result ? '*' : result.winner === 'w' ? '1-0' : result.winner === 'b' ? '0-1' : '1/2-1/2';
  const two = (n: number) => String(n).padStart(2, '0');
  chess.header('Event', 'Two-player game');
  chess.header('Date', `${date.getFullYear()}.${two(date.getMonth() + 1)}.${two(date.getDate())}`);
  chess.header('White', setup.names.w.replace(/["\\]/g, ''));
  chess.header('Black', setup.names.b.replace(/["\\]/g, ''));
  chess.header('Result', score);
  chess.header('TimeControl', setup.time ? `${setup.time.minutes * 60}+${setup.time.increment}` : '-');
  return chess.pgn();
}

// ---- Saving -------------------------------------------------------------

export const MAX_NAME = 16;
export const MAX_MINUTES = 180;
export const MAX_INCREMENT = 60;

const wholeBetween = (n: unknown, min: number, max: number): n is number =>
  Number.isInteger(n) && (n as number) >= min && (n as number) <= max;

/** Tidies a setup from a form or from storage; anything odd becomes the default. */
export function cleanSetup(raw: unknown): Setup {
  const { names, time, seating } = (raw ?? {}) as Partial<Setup>;
  const name = (color: Color) => {
    const given: unknown = names?.[color];
    return (typeof given === 'string' && given.trim().slice(0, MAX_NAME)) || DEFAULT_SETUP.names[color];
  };
  const timeOk =
    time === null || (wholeBetween(time?.minutes, 1, MAX_MINUTES) && wholeBetween(time?.increment, 0, MAX_INCREMENT));
  return {
    names: { w: name('w'), b: name('b') },
    time: !timeOk || time === undefined ? DEFAULT_SETUP.time : time,
    seating: seating === 'pass' || seating === 'across' ? seating : 'beside',
  };
}

/** The game as text. A running clock is stored stopped, so time away doesn't count. */
export function serialize(game: FriendGame, now: number): string {
  const { setup, moves, clocks, used, result } = pause(game, now);
  // A finished game isn't picked up again; only its settings are.
  return JSON.stringify(result ? { setup } : { setup, moves: moves.map((m) => m.san), clocks, used });
}

/** Rebuilds a saved game. Damaged moves or clocks give a fresh game with the same settings. */
export function deserialize(raw: string | null): FriendGame | null {
  if (!raw) return null;
  let data: { setup?: unknown; moves?: string[]; clocks?: Clocks[]; used?: number };
  try {
    data = JSON.parse(raw);
    if (!data || typeof data !== 'object') return null;
  } catch {
    return null;
  }
  const fresh = newGame(cleanSetup(data.setup));
  if (!data.moves?.length) return fresh;
  try {
    const chess = replay(data.moves);
    if (chess.isGameOver()) return fresh;
    const moves = chess.history({ verbose: true });
    if (!fresh.setup.time) return { ...fresh, moves };
    const { clocks, used } = data;
    const valid =
      Array.isArray(clocks) &&
      clocks.length === moves.length + 1 &&
      clocks.every((c) => c.w >= 0 && c.b >= 0) &&
      typeof used === 'number' &&
      used >= 0;
    return valid ? { ...fresh, moves, clocks, used } : fresh;
  } catch {
    return fresh;
  }
}
