import { readFileSync } from 'node:fs';
import { Chess } from 'chess.js';
import { describe, expect, it, vi } from 'vitest';
import { allPositionIds, drillPositions, endgameRefs, positionId } from '@/lib/endgames/catalog';
import { drillOutcome, keeps, stillThere } from '@/lib/endgames/referee';
import type { Target } from '@/lib/lessons/playout';
import { openings } from '@/lib/openings/lines';
import { parseLines } from '@/lib/openings/repository';
import { endgames } from '@/prisma/content/endgames';

vi.mock('@/lib/db', () => ({ prisma: {} }));

const after = (fen: string, ...moves: string[]) => {
  const g = new Chess(fen);
  moves.forEach((m) => g.move(m));
  return g;
};

describe('endgame content', () => {
  it.each(endgames.map((e) => [e.slug, e] as const))('%s can be played', (_, e) => {
    for (const p of drillPositions(e)) {
      const g = new Chess(p.fen); // throws on a broken position
      expect(g.isGameOver(), p.id).toBe(false);
      const flipped = p.fen.replace(/ ([wb]) /, (_m, c) => (c === 'w' ? ' b ' : ' w '));
      expect(new Chess(flipped).isCheck(), `${p.id}: the side that moved is in check`).toBe(false);
      if (p.first) g.move(p.first); // throws when it isn't legal
      expect(p.best !== undefined, `${p.id}: checkmates say what best play needs`).toBe(p.target.kind === 'mate');
    }
    expect(e.steps.length).toBeGreaterThan(1);
  });

  it('has ids of its own, apart from opening lines', () => {
    expect(new Set(allPositionIds).size).toBe(allPositionIds.length);
    expect(openings.map((o) => o.slug)).not.toContain('endgames');
  });

  it('is counted right where the number is written out', () => {
    for (const file of ['components/landing/Scoresheet.tsx', 'lib/text-export.ts']) {
      expect(readFileSync(file, 'utf8')).toMatch(new RegExp(`\\b${endgameRefs.length} (essential endgames|endings)`));
    }
  });

  it('is saved to an account like opening lines', () => {
    const id = positionId('lucena-position', 'bridge');
    expect(parseLines([{ id, level: 1, due: 5, at: 5 }, { id: 'endgames/none/none', level: 1, due: 5, at: 5 }], 10)).toEqual([
      { id, level: 1, due: 5, at: 5 },
    ]);
  });
});

describe('referee', () => {
  const win: Target = { kind: 'promote' };
  const hold: Target = { kind: 'hold', moves: 12 };
  // Scores are the opponent's, who is to move.
  it('tells a kept result from one given away', () => {
    expect(keeps(win, { cp: -150, pv: [] })).toBe(true);
    expect(keeps(win, { cp: -34, pv: [] })).toBe(false);
    expect(keeps(win, { cp: 0, mate: -12, pv: [] })).toBe(true);
    expect(keeps(hold, { cp: 66, pv: [] })).toBe(true);
    expect(keeps(hold, { cp: 238, pv: [] })).toBe(false);
    expect(keeps(hold, { cp: 0, mate: 9, pv: [] })).toBe(false);
  });

  it('reads the score as the reader’s own on their turn', () => {
    expect(stillThere(win, { cp: 150, pv: [] })).toBe(true);
    expect(stillThere(win, { cp: 0, pv: [] })).toBe(false);
    expect(stillThere(hold, { cp: -66, pv: [] })).toBe(true);
    expect(stillThere(hold, { cp: 0, mate: -9, pv: [] })).toBe(false);
  });

  it('lets both sides queen in Réti’s study', () => {
    const start = '7K/8/k1P5/7p/8/8/8/8 w - - 0 1';
    const g = after(start, 'Kg7', 'h4', 'Kf6', 'h3', 'Ke7', 'h2', 'c7', 'Kb7', 'Kd7', 'h1=Q');
    expect(drillOutcome(g, start, hold, 5, true)).toBeNull();
    expect(drillOutcome(g, start, hold, 5, false)).toMatchObject({ won: false });
  });

  it('counts a rook given up for the last pawn as a win', () => {
    const start = '1K6/1P1k4/8/8/8/8/1r6/2R5 w - - 0 1';
    const g = new Chess('1r6/2K5/8/3k4/8/8/8/2R5 w - - 0 1');
    expect(drillOutcome(g, start, win, 3, true)).toBeNull(); // still to be taken
    expect(drillOutcome(new Chess('1K6/8/3k4/8/8/8/8/2R5 w - - 0 1'), start, win, 4, true)).toMatchObject({ won: true });
  });

  it('ends on stalemate and on checkmate whatever the engine thought', () => {
    const start = '7k/5Q2/8/8/8/3K4/8/8 w - - 0 1';
    expect(drillOutcome(after(start, 'Kd4'), start, { kind: 'mate' }, 1, true)).toMatchObject({ won: false });
    const mate = '7k/8/5K2/8/8/8/8/6Q1 w - - 0 1';
    expect(drillOutcome(after(mate, 'Qg7#'), mate, { kind: 'mate' }, 1, true)).toMatchObject({ won: true });
  });

  it('accepts a rook instead of a queen', () => {
    const start = '8/4P3/8/8/8/2k5/8/4K3 w - - 0 1';
    expect(drillOutcome(after(start, 'e8=R', 'Kd3'), start, win, 1, true)).toMatchObject({ won: true });
  });
});
