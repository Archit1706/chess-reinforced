import { Chess } from 'chess.js';
import { beforeEach, describe, expect, it } from 'vitest';
import { findOpening, openings, practiceLines } from '@/lib/openings/lines';
import { advance, buildCards, cardsFor, readBest, saveBest, SLOW_MS, summary, toReview, type Answer } from '@/lib/openings/timed';
import { linePath } from '@/lib/openings/types';

const lines = practiceLines();
const cards = buildCards(lines);
const position = (fen: string) => fen.split(' ').slice(0, 4).join(' ');
const answer = (i: number, right: boolean, ms = 1000): Answer => ({ card: cards[i], right, ms, played: 'a3' });

describe('timed drill cards', () => {
  it('ask for the move of the line, with the reader to move', () => {
    for (const c of cards) {
      const game = new Chess(c.fen);
      expect(game.turn()).toBe(c.side);
      expect(game.move({ from: c.from, to: c.to }).san).toBe(c.san);
      expect(c.note, `${c.lines[0]} ${c.san}`).toBeTruthy();
    }
  });

  it('never want two different moves in one position', () => {
    const answers = new Map<string, string>();
    for (const c of cards) {
      const at = position(c.fen);
      expect(answers.get(at) ?? c.san, `${c.opening} ${at}`).toBe(c.san);
      answers.set(at, c.san);
    }
  });

  it('cover every line, so any choice has something to ask', () => {
    for (const l of lines) expect(cardsFor(cards, [l.id]).length, l.id).toBeGreaterThan(1);
    expect(cardsFor(cards, [])).toEqual([]);
  });

  it('lead back to a line that was asked for', () => {
    const shared = cards.find((c) => c.lines.length > 1)!;
    const second = shared.lines[1];
    expect(cardsFor([shared], [second])[0].lines).toEqual([second]);
    for (const c of cards) {
      const [, slug, line] = linePath(c.lines[0]).match(/^\/openings\/(.+)\?line=(.+)$/)!;
      expect(findOpening(slug)?.lines.some((l) => l.id === line)).toBe(true);
    }
    expect(openings.some((o) => o.slug === 'timed')).toBe(false);
  });
});

describe('a round', () => {
  const pool = cards.slice(0, 6);
  const [a, b, c, d, e] = pool;

  it('brings a missed position back a little later', () => {
    expect(advance([a, b, c, d, e], pool, false, Math.random)).toEqual([b, c, d, a, e]);
    expect(advance([a, b, c, d, e], pool, true, Math.random)).toEqual([b, c, d, e]);
    expect(advance([a, b], pool, false, Math.random)).toEqual([b, a]);
  });

  it('deals again at the end, without asking the same position twice in a row', () => {
    for (const right of [true, false]) {
      const next = advance([a], pool, right, Math.random);
      expect(next[0]).not.toBe(a);
      expect(new Set(next)).toEqual(new Set(pool));
    }
    expect(advance([a], [a], true, Math.random)).toEqual([a]);
  });

  it('is summed up', () => {
    expect(summary([])).toEqual({ right: 0, missed: 0, pace: null });
    expect(summary([answer(0, true, 2000), answer(1, false), answer(2, true, 4000)])).toEqual({ right: 2, missed: 1, pace: 3 });
  });

  it('lists each miss once, then slow answers, slowest first', () => {
    const list = toReview([
      answer(3, true, SLOW_MS), answer(0, false), answer(1, true), answer(0, false), answer(0, true, SLOW_MS * 3), answer(2, true, SLOW_MS * 2),
    ]);
    expect(list.map((x) => cards.indexOf(x.card))).toEqual([0, 2, 3]);
  });
});

describe('best score', () => {
  beforeEach(() => localStorage.clear());

  it('is kept per choice of lines and time, and only goes up', () => {
    saveBest('mine', 60, 9);
    saveBest('mine', 60, 4);
    saveBest('mine', 180, 20);
    expect([readBest('mine', 60), readBest('mine', 180), readBest('all', 60)]).toEqual([9, 20, 0]);
  });

  it('survives damaged storage', () => {
    localStorage.setItem('chess-openings-timed', '{oops');
    expect(readBest('all', 60)).toBe(0);
    saveBest('all', 60, 3);
    expect(readBest('all', 60)).toBe(3);
  });
});
