import { beforeEach, describe, expect, it } from 'vitest';
import { Chess } from 'chess.js';
import { useGameStore } from '@/store/game-store';
import { viewedPly, indexForPly, START_INDEX, LIVE_INDEX } from '@/lib/history-nav';

const START = new Chess().fen();
const store = () => useGameStore.getState();

function playMoves(...moves: [string, string][]) {
  for (const [from, to] of moves) {
    expect(store().movePiece(from as never, to as never)).toBe(true);
  }
}

beforeEach(() => {
  store().reset();
  store().newGame();
});

describe('history index helpers', () => {
  it('round-trips every ply', () => {
    for (let ply = 0; ply <= 5; ply++) {
      expect(viewedPly(indexForPly(ply, 5), 5)).toBe(ply);
    }
    expect(indexForPly(0, 5)).toBe(START_INDEX);
    expect(indexForPly(5, 5)).toBe(LIVE_INDEX);
    expect(indexForPly(-3, 5)).toBe(START_INDEX);
    expect(indexForPly(99, 5)).toBe(LIVE_INDEX);
  });
});

describe('browsing a game', () => {
  it('goes to the real starting position', () => {
    playMoves(['e2', 'e4'], ['e7', 'e5']);
    store().goToMove(START_INDEX);
    expect(store().fen).toBe(START);
    expect(store().lastMove).toBeNull();
    expect(store().history).toHaveLength(2);
  });

  it('can step back from a one-move game', () => {
    playMoves(['e2', 'e4']);
    store().stepBack();
    expect(store().fen).toBe(START);
    store().stepForward();
    expect(store().historyIndex).toBe(LIVE_INDEX);
    expect(store().fen).not.toBe(START);
  });

  it('does not wrap to the latest move when undo reaches the start', () => {
    playMoves(['e2', 'e4'], ['e7', 'e5']);
    store().goToMove(0);
    store().undo();
    expect(store().fen).toBe(START);
    store().undo();
    expect(store().fen).toBe(START);
  });

  it('exports the whole game while viewing an earlier move', () => {
    playMoves(['e2', 'e4'], ['e7', 'e5'], ['g1', 'f3']);
    store().goToMove(0);
    expect(store().getPgn()).toContain('Nf3');
  });

  it('replays games that started from a custom position', () => {
    const fen = '4k3/8/8/8/8/8/4P3/4K3 w - - 0 1';
    store().newGame(fen);
    playMoves(['e2', 'e4']);
    store().goToMove(START_INDEX);
    expect(store().fen).toBe(fen);
  });
});
