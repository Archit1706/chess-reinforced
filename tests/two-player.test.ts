import { Chess, type Square } from 'chess.js';
import { describe, expect, it } from 'vitest';
import {
  canMate, checkTime, cleanSetup, DEFAULT_SETUP, deserialize, finish, formatClock, isPaused, newGame, pause, play,
  rematch, resultText, resume, serialize, takeBack, timeLeft, toPgn, type FriendGame, type TimeControl,
} from '@/lib/two-player/game';

const start = (time: TimeControl | null = { minutes: 5, increment: 3 }) =>
  newGame({ ...DEFAULT_SETUP, names: { w: 'Ana', b: 'Ben' }, time });

/** Plays "e2e4"-style moves, one second apart from `now`. */
function moves(game: FriendGame, list: string, now = 0): FriendGame {
  for (const m of list.split(' ')) {
    const next = play(game, { from: m.slice(0, 2) as Square, to: m.slice(2, 4) as Square }, now);
    if (!next) throw new Error(`illegal ${m}`);
    game = next;
    now += 1000;
  }
  return game;
}

describe('the clock', () => {
  it('starts with White’s first move, for Black', () => {
    const g = start();
    expect(timeLeft(g, 'w', 99_999)).toBe(300_000);
    const after = moves(g, 'e2e4', 50_000);
    expect(timeLeft(after, 'w', 60_000)).toBe(300_000);
    expect(timeLeft(after, 'b', 60_000)).toBe(290_000);
  });

  it('adds the increment to the player who moved', () => {
    const g = moves(moves(start(), 'e2e4', 0), 'e7e5', 10_000);
    expect(timeLeft(g, 'b', 12_000)).toBe(293_000);
    expect(timeLeft(g, 'w', 12_000)).toBe(298_000);
  });

  it('stands still while paused and refuses moves', () => {
    const g = pause(moves(start(), 'e2e4', 0), 5_000);
    expect(isPaused(g)).toBe(true);
    expect(timeLeft(g, 'b', 500_000)).toBe(295_000);
    expect(play(g, { from: 'e7', to: 'e5' }, 6_000)).toBeNull();
    expect(timeLeft(resume(g, 600_000), 'b', 601_000)).toBe(294_000);
  });

  it('ends the game at zero, even if a move comes first', () => {
    const g = moves(start(), 'e2e4', 0);
    expect(checkTime(g, 299_999)).toBe(g);
    expect(checkTime(g, 300_000).result).toEqual({ winner: 'w', reason: 'time' });
    const late = play(g, { from: 'e7', to: 'e5' }, 300_001)!;
    expect(late.result?.reason).toBe('time');
    expect(late.moves).toHaveLength(1);
  });

  it('gives time back with a move', () => {
    const two = moves(moves(start(), 'e2e4', 0), 'e7e5', 10_000);
    const one = takeBack(two, 40_000);
    expect(timeLeft(one, 'b', 40_000)).toBe(300_000);
    expect(one.since).toBe(40_000);
    expect(takeBack(one, 50_000).since).toBeNull();
    expect(takeBack(pause(two, 11_000), 12_000).since).toBeNull();
  });

  it('is absent when playing without one', () => {
    const g = moves(start(null), 'e2e4 e7e5');
    expect([g.since, g.clocks, isPaused(g)]).toEqual([null, [], false]);
    expect(checkTime(g, 1e12).result).toBeNull();
    expect(takeBack(g, 0).moves).toHaveLength(1);
  });

  it('reads well', () => {
    expect([3_723_000, 600_000, 65_900, 20_000, 19_990, 5_040, 0].map(formatClock)).toEqual([
      '1:02:03', '10:00', '1:05', '0:20', '0:19.9', '0:05.0', '0:00.0',
    ]);
  });
});

describe('running out of time', () => {
  const can = (fen: string) => canMate(new Chess(fen), 'w');
  it('only loses if the other side could give mate', () => {
    expect(can('4k3/q7/8/8/8/8/8/4K3 w - - 0 1')).toBe(false);
    expect(can('4k3/q7/8/8/8/8/P7/4K3 w - - 0 1')).toBe(true);
    expect(can('4k3/q7/8/8/8/8/N7/4K3 w - - 0 1')).toBe(false);
    expect(can('4k3/r7/8/8/8/8/N7/4K3 w - - 0 1')).toBe(true);
    expect(can('4k3/q7/8/8/8/8/NN6/4K3 w - - 0 1')).toBe(true);
    expect(can('4k3/q7/8/8/8/8/B7/4K3 w - - 0 1')).toBe(false);
    expect(can('4k3/p7/8/8/8/8/B7/4K3 w - - 0 1')).toBe(true);
    expect(can('4k3/8/8/8/8/8/BB6/4K3 w - - 0 1')).toBe(true);
  });
});

describe('ending', () => {
  it('knows checkmate and stops the clock', () => {
    const g = moves(start(), 'f2f3 e7e5 g2g4 d8h4');
    expect(g.result).toEqual({ winner: 'b', reason: 'checkmate' });
    expect(g.since).toBeNull();
    expect(resultText(g)).toEqual({ title: 'Ben wins', detail: 'By checkmate' });
    expect(takeBack(g, 0)).toBe(g);
  });

  it('knows repetition, across the whole game', () => {
    const g = moves(start(), 'g1f3 g8f6 f3g1 f6g8 g1f3 g8f6 f3g1 f6g8');
    expect(g.result?.reason).toBe('repetition');
  });

  it('has words for every ending', () => {
    const g = moves(start(), 'e2e4');
    for (const reason of ['stalemate', 'repetition', 'fifty moves', 'material', 'time, no mate', 'agreement'] as const) {
      expect(resultText(finish(g, { winner: null, reason }, 0))?.detail).toBeTruthy();
    }
    for (const reason of ['checkmate', 'time', 'resignation'] as const) {
      expect(resultText(finish(g, { winner: 'w', reason }, 0))?.detail).toBeTruthy();
    }
  });

  it('writes a PGN with the result', () => {
    const g = finish(moves(start(), 'e2e4 e7e5'), { winner: 'w', reason: 'resignation' }, 0);
    const pgn = toPgn(g, new Date(2030, 0, 5));
    for (const part of ['[White "Ana"]', '[Date "2030.01.05"]', '[TimeControl "300+3"]', '1. e4 e5 1-0']) {
      expect(pgn).toContain(part);
    }
    const again = new Chess();
    again.loadPgn(pgn);
    expect(again.history()).toEqual(['e4', 'e5']);
  });

  it('swaps people, but not the names of the pieces', () => {
    expect(rematch(start()).setup.names).toEqual({ w: 'Ben', b: 'Ana' });
    expect(rematch(newGame(DEFAULT_SETUP)).setup.names).toEqual(DEFAULT_SETUP.names);
  });
});

describe('saving', () => {
  it('brings a game back paused, without the time away', () => {
    const g = moves(moves(start(), 'e2e4', 0), 'e7e5', 10_000);
    const back = deserialize(serialize(g, 14_000))!;
    expect(isPaused(back)).toBe(true);
    expect(back.moves.map((m) => m.san)).toEqual(['e4', 'e5']);
    expect(timeLeft(back, 'w', 0)).toBe(296_000);
    expect(timeLeft(back, 'b', 0)).toBe(293_000);
  });

  it('keeps only the settings of a finished game', () => {
    const g = finish(moves(start(), 'e2e4'), { winner: null, reason: 'agreement' }, 0);
    expect(deserialize(serialize(g, 0))).toEqual(start());
  });

  it('survives damage', () => {
    expect(deserialize(null)).toBeNull();
    expect(deserialize('{oops')).toBeNull();
    expect(deserialize('null')).toBeNull();
    const setup = start().setup;
    expect(deserialize(JSON.stringify({ setup, moves: ['e4', 'Ke4'], clocks: [], used: 0 }))).toEqual(start());
    expect(deserialize(JSON.stringify({ setup, moves: ['e4'], clocks: [{}, {}], used: 0 }))).toEqual(start());
    expect(deserialize(JSON.stringify({ setup, moves: 'e4' }))).toEqual(start());
  });

  it('tidies settings', () => {
    expect(cleanSetup({ names: { w: '  ', b: 'A name that is far too long' }, time: { minutes: 0, increment: 1 } })).toEqual({
      names: { w: 'White', b: 'A name that is f' },
      time: DEFAULT_SETUP.time,
      seating: 'beside',
    });
    expect(cleanSetup({ time: null, seating: 'across' })).toMatchObject({ time: null, seating: 'across' });
  });
});
