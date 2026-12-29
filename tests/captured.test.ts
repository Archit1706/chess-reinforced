import { describe, expect, it } from 'vitest';
import { Chess } from 'chess.js';
import { capturedBy } from '@/lib/captured';
import { botName } from '@/lib/banter';
import { formatTheme } from '@/lib/puzzles/lichess';

describe('capturedBy', () => {
  it('groups each side’s captures, pawns first', () => {
    const game = new Chess();
    for (const san of ['e4', 'd5', 'exd5', 'Qxd5', 'Nc3', 'Qxg2', 'Bxg2']) game.move(san);
    const moves = game.history({ verbose: true });
    expect(capturedBy(moves, 'w')).toEqual([
      { piece: 'p', count: 1 },
      { piece: 'q', count: 1 },
    ]);
    expect(capturedBy(moves, 'b')).toEqual([{ piece: 'p', count: 2 }]);
  });

  it('counts an en passant pawn', () => {
    const game = new Chess();
    for (const san of ['e4', 'a6', 'e5', 'd5', 'exd6']) game.move(san);
    expect(capturedBy(game.history({ verbose: true }), 'w')).toEqual([{ piece: 'p', count: 1 }]);
  });
});

describe('labels', () => {
  it('names the opponent by level', () => {
    expect([800, 1200, 1500, 2000, 2500].map(botName)).toEqual([
      'Rookie Bot',
      'Casual Bot',
      'Club Bot',
      'Expert Bot',
      'Master Bot',
    ]);
  });

  it('writes puzzle themes as readable labels', () => {
    expect(formatTheme('mateIn1')).toBe('Mate in 1');
    expect(formatTheme('kingsideAttack')).toBe('Kingside attack');
    expect(formatTheme('fork')).toBe('Fork');
  });
});
