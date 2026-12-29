import { beforeEach, describe, expect, it } from 'vitest';
import { useGameStore } from '@/store/game-store';

const KEY = 'chess-unfinished-game';
const game = () => useGameStore.getState();

/** What a page load does: the store starts empty, only localStorage survives. */
function reload() {
  const saved = localStorage.getItem(KEY);
  game().reset();
  if (saved === null) localStorage.removeItem(KEY);
  else localStorage.setItem(KEY, saved);
}

function play(...moves: [string, string][]) {
  for (const [from, to] of moves) {
    expect(game().movePiece(from as never, to as never, 'q', true)).toBe(true);
  }
}

beforeEach(() => {
  localStorage.clear();
  game().reset();
  game().setMode('vsComputer');
  game().newGame();
});

describe('resuming an unfinished game', () => {
  it('restores the moves, side and last move', () => {
    game().setPlayerColor('b');
    play(['e2', 'e4'], ['e7', 'e5'], ['g1', 'f3']);
    const { fen } = game();
    reload();
    expect(game().history).toHaveLength(0);

    expect(game().resumeSavedGame()).toBe(true);
    expect(game()).toMatchObject({
      fen,
      mode: 'vsComputer',
      playerColor: 'b',
      turn: 'b',
      lastMove: { from: 'g1', to: 'f3' },
    });
    expect(game().getPgn()).toContain('1. e4 e5 2. Nf3');
    game().undo();
    expect(game().history).toHaveLength(1);
  });

  it('follows a take-back', () => {
    play(['e2', 'e4'], ['e7', 'e5'], ['g1', 'f3'], ['b8', 'c6']);
    game().undo();
    reload();
    game().resumeSavedGame();
    expect(game().history.map((m) => m.san)).toEqual(['e4', 'e5']);
  });

  it('keeps the whole game when reloaded while looking back', () => {
    play(['e2', 'e4'], ['e7', 'e5']);
    game().stepBack();
    reload();
    game().resumeSavedGame();
    expect(game().history).toHaveLength(2);
    expect(game().historyIndex).toBe(-1);
  });

  it('has nothing to resume after a new game or a finished one', () => {
    play(['e2', 'e4']);
    game().newGame();
    expect(game().resumeSavedGame()).toBe(false);

    play(['f2', 'f3'], ['e7', 'e5'], ['g2', 'g4'], ['d8', 'h4']);
    expect(game().isCheckmate).toBe(true);
    expect(game().resumeSavedGame()).toBe(false);
  });

  it.each(['{', 'null', '{"moves":["e5"],"playerColor":"w"}', '{"moves":[],"playerColor":"w"}'])(
    'drops damaged data: %s',
    (raw) => {
      localStorage.setItem(KEY, raw);
      expect(game().resumeSavedGame()).toBe(false);
      expect(localStorage.getItem(KEY)).toBeNull();
    }
  );
});

it('remembers that a finished game was recorded until it is taken back', () => {
  play(['f2', 'f3'], ['e7', 'e5'], ['g2', 'g4'], ['d8', 'h4']);
  expect(game().resultRecorded).toBe(false);
  game().markResultRecorded();
  expect(game().resultRecorded).toBe(true);
  game().undo();
  expect(game().resultRecorded).toBe(false);
});
