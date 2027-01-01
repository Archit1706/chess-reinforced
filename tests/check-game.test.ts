import { describe, expect, it } from 'vitest';
import { Chess } from 'chess.js';
import { checkGame, groupSlips, movesOf, openingBook } from '@/lib/openings/check-game';
import { linePath } from '@/lib/openings/types';
import { openings, practiceLines } from '@/lib/openings/lines';

const lines = practiceLines();
const books = { w: openingBook(lines, 'w'), b: openingBook(lines, 'b') };
const check = (san: string, side: 'w' | 'b') => {
  const game = new Chess();
  for (const m of san.split(' ')) game.move(m);
  return checkGame(movesOf(game.pgn()), side, books[side]);
};

describe('checking a game against the openings', () => {
  it('finds the move that left the line', () => {
    const c = check('e4 e5 Nf3 Nc6 Bc4 Bc5 Ng5 Qxg5', 'w');
    expect(c).toMatchObject({ kind: 'slip', ply: 6, played: { san: 'Ng5' }, wanted: { san: 'c3' }, line: { opening: 'Italian Game' } });
    if (c.kind !== 'slip') return;
    expect(c.wanted.note).toBeTruthy();
    expect(new Chess(c.fen).move(c.wanted.san).after).toBe(c.wanted.fen);
    expect(new Chess(c.since).move('Bc5').after).toBe(c.fen);
  });

  it('says when the opponent left first, and what was expected', () => {
    expect(check('e4 e5 Nf3 Nc6 Bc4 h6 c3', 'w')).toMatchObject({ kind: 'opponent', played: { san: 'h6' }, expected: ['Bc5', 'Nf6', 'Nd4'] });
  });

  it('accepts another move order', () => {
    expect(check('Nf3 Nc6 e4 e5 Bc4 Bc5 a3', 'w')).toMatchObject({ kind: 'slip', ply: 6, wanted: { san: 'c3' } });
  });

  it('is silent about openings the trainer does not have', () => {
    expect(check('e4 e5 Nf3 Nc6 Nc3 Nf6', 'w').kind).toBe('other');
    expect(check('d4 d5 c4 c6 Nf3', 'b').kind).toBe('other'); // Slav, not a failed QGD
    expect(check('d4 Nf6 c4 e6 Nc3', 'b').kind).toBe('other'); // Nimzo, not a failed King's Indian
    expect(check('e4 c5 Nf3', 'w').kind).toBe('other');
    expect(checkGame([], 'w', books.w).kind).toBe('other');
    expect(movesOf('not a game')).toEqual([]);
  });

  it('follows every line to its end, from the right side only', () => {
    for (const line of lines) {
      const san = line.moves.map((m) => m.san).join(' ');
      expect(check(san, line.side), line.id).toMatchObject({ kind: 'followed', ply: line.moves.length });
      // One of the reader's moves short: the game ended, nobody slipped.
      expect(check(line.moves.slice(0, -1).map((m) => m.san).join(' '), line.side).kind, line.id).toBe('followed');
    }
  });

  it('knows each opening once its defining moves are played', () => {
    for (const o of openings) {
      const san = o.first.replace(/\d+\./g, '');
      expect(check(san, o.side), o.slug).toMatchObject({ kind: 'followed', line: { opening: o.name } });
    }
  });

  it('counts the same slip once, the most frequent first', () => {
    const once = check('e4 c5 Nf3 a6 d4', 'b');
    const twice = check('e4 e5 Nf3 Nc6 Bc4 Bc5 Ng5', 'w');
    const swapped = check('Nf3 Nc6 e4 e5 Bc4 Bc5 Ng5', 'w');
    const groups = groupSlips([once, twice, swapped].map((c, game) => ({ game, check: c })));
    expect(groups.map((g) => g.games)).toEqual([[1, 2], [0]]);
    expect(linePath(groups[0].slip.line.id)).toBe('/openings/italian-game?line=giuoco-pianissimo');
  });
});
