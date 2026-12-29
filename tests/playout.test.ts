import { Chess } from 'chess.js';
import { describe, expect, it } from 'vitest';
import { parseChessBlock } from '@/lib/lessons/blocks';
import { parseTarget, playoutOutcome } from '@/lib/lessons/playout';

/** Judge `fen`, for the side `reader`, in a game that began from bare kings and a pawn. */
const outcome = (fen: string, reader: 'w' | 'b', target: string, moves = 1, start = '4k3/8/8/8/8/8/4P3/4K3') =>
  playoutOutcome(new Chess(fen), `${start} ${reader} - - 0 1`, parseTarget(target)!, moves);

describe('chess block keys', () => {
  it('splits comments from moves', () => {
    const block = parseChessBlock('mode: animate\nmoves: e4 {Takes space, at once.} e5 Nf3');
    expect(block.moves).toEqual(['e4', 'e5', 'Nf3']);
    expect(block.notes).toEqual(['Takes space, at once.', undefined, undefined]);
    expect(parseChessBlock('moves: e4 e5').notes).toBeUndefined();
  });

  it('collects several wrong moves', () => {
    expect(parseChessBlock('wrong: Qf7 | Stalemate!\nwrong: Kf6 | Too slow.').wrong).toEqual({
      Qf7: 'Stalemate!',
      Kf6: 'Too slow.',
    });
  });

  it('reads targets and refuses unknown ones', () => {
    expect(parseTarget('hold 12')).toEqual({ kind: 'hold', moves: 12 });
    expect(parseTarget('mate')).toEqual({ kind: 'mate' });
    expect(parseTarget('hold')).toBeUndefined();
    expect(parseTarget('win')).toBeUndefined();
  });
});

describe('playoutOutcome', () => {
  it('tells mate from being mated', () => {
    const mate = '7k/6Q1/6K1/8/8/8/8/8 b - - 0 1';
    expect(outcome(mate, 'w', 'mate')?.won).toBe(true);
    expect(outcome(mate, 'b', 'hold 5')?.won).toBe(false);
  });

  it('counts stalemate as a failure when winning and a success when holding', () => {
    const stalemate = '7k/5Q2/6K1/8/8/8/8/8 b - - 0 1';
    expect(outcome(stalemate, 'w', 'mate')?.won).toBe(false);
    expect(outcome(stalemate, 'b', 'hold 5')?.won).toBe(true);
  });

  it('counts a promotion only once the board has answered', () => {
    expect(outcome('3kQ3/8/8/8/8/8/8/4K3 b - - 0 1', 'w', 'promote')).toBeNull();
    expect(outcome('4k3/8/8/8/8/8/8/Q3K3 w - - 0 1', 'w', 'promote')?.won).toBe(true);
    expect(outcome('4k3/8/8/8/8/8/8/R3K3 w - - 0 1', 'w', 'promote')?.won).toBe(false);
  });

  it('holds for the asked number of moves', () => {
    const fen = '4k3/8/8/4K3/4P3/8/8/8 b - - 0 1';
    expect(outcome(fen, 'b', 'hold 3', 2)).toBeNull();
    expect(outcome(fen, 'b', 'hold 3', 3)?.won).toBe(true);
    expect(outcome('4Q3/7k/8/4K3/8/8/8/8 b - - 0 1', 'b', 'hold 3', 1)?.won).toBe(false);
  });

  it('ignores an enemy queen that was there from the start', () => {
    const fen = '4Q3/7k/8/4K3/8/8/8/r7 b - - 0 1';
    expect(outcome(fen, 'b', 'hold 3', 1, fen.split(' ')[0])).toBeNull();
  });

  it('clears the board down to the king', () => {
    expect(outcome('4k3/8/8/8/8/8/8/R3K3 w - - 0 1', 'w', 'clear')?.won).toBe(true);
    expect(outcome('4k3/p7/8/8/8/8/8/R3K3 w - - 0 1', 'w', 'clear')).toBeNull();
  });
});
