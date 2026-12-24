import { describe, expect, it } from 'vitest';
import { Chess } from 'chess.js';
import { analyzeGame, type Evaluator } from '@/lib/analysis';

function movesOf(sans: string[], fen?: string) {
  const game = new Chess(fen);
  for (const san of sans) game.move(san);
  return game.history({ verbose: true });
}

/** Mimics Stockfish: a finished position yields no line, which reads as 0. */
const engine =
  (scores: Record<number, number>): Evaluator =>
  async (fen) => {
    const [, turn, , , , moveNumber] = fen.split(' ');
    const ply = (Number(moveNumber) - 1) * 2 + (turn === 'b' ? 1 : 0);
    return { cp: scores[ply] ?? 0 };
  };

describe('analyzeGame', () => {
  it('does not punish the move that delivers checkmate', async () => {
    const result = await analyzeGame(movesOf(['f3', 'e5', 'g4', 'Qh4#']), {
      evaluate: engine({ 3: 99_999 }),
    });
    const mate = result.moves[3];
    expect(mate.classification).toBe('best');
    expect(mate.centipawnLoss).toBe(0);
    expect(mate.evaluation).toBeLessThan(0); // White's point of view: lost
  });

  it('scores a stalemating move against the win it threw away', async () => {
    const fen = '7k/8/5K2/6Q1/8/8/8/8 w - - 0 1';
    const result = await analyzeGame(movesOf(['Qg6'], fen), {
      startFen: fen,
      evaluate: async () => ({ cp: 900 }),
    });
    expect(result.moves[0].classification).toBe('blunder');
  });

  it('does not count swings between two winning scores as huge losses', async () => {
    // Mate available, played a move that is still completely winning.
    const result = await analyzeGame(movesOf(['e4']), {
      evaluate: engine({ 0: 99_990, 1: -1_500 }),
    });
    expect(result.moves[0].centipawnLoss).toBe(0);
    expect(result.averageCentipawnLoss.white).toBe(0);
  });
});
