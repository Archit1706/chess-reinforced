import { beforeEach, describe, expect, it } from 'vitest';
import { openingLines, openings } from '@/lib/openings/lines';
import { afterRun, lineState, nextLine, readProgress, saveRun } from '@/lib/openings/progress';
import { numbered } from '@/lib/openings/types';

const DAY = 86_400_000;

describe('opening content', () => {
  it.each(openings.map((o) => [o.slug, o] as const))('%s is legal, explained and unambiguous', (_, o) => {
    const mine = o.side === 'w' ? 0 : 1;
    const answers = new Map<string, string>();
    const lines = openingLines(o); // throws on an illegal move
    expect(new Set(lines.map((l) => l.id)).size).toBe(lines.length);
    for (const line of lines) {
      expect(line.moves.length, line.id).toBeGreaterThanOrEqual(8);
      expect((line.moves.length - 1) % 2, `${line.id} ends on the reader's move`).toBe(mine);
      line.moves.forEach((m, i) => {
        if (i % 2 !== mine) {
          expect(m.note, `${line.id} explains a reply at ${m.san}`).toBeUndefined();
          return;
        }
        expect(m.note, `${line.id} ${m.san}`).toBeTruthy();
        // Move counters aside, the same position must always want the same move.
        const before = i ? line.moves[i - 1].fen.split(' ').slice(0, 4).join(' ') : 'start';
        expect(answers.get(before) ?? m.san, `${line.id} at move ${i}`).toBe(m.san);
        answers.set(before, m.san);
      });
    }
  });

  it('starts every line with the moves in the list', () => {
    for (const o of openings) {
      const [first] = openingLines(o);
      expect(numbered(first.moves).join(' ').startsWith(o.first), o.slug).toBe(true);
    }
  });
});

describe('opening progress', () => {
  beforeEach(() => localStorage.clear());

  it('waits longer after each clean run and starts again after a slip', () => {
    let p = afterRun(undefined, true, 0);
    expect(p).toEqual({ level: 1, due: DAY });
    p = afterRun(p, true, DAY);
    expect(p).toEqual({ level: 2, due: 4 * DAY });
    expect(afterRun(p, true, 2 * DAY)).toEqual(p); // early repeat
    expect(lineState(p, 2 * DAY)).toBe('learned');
    expect(lineState(p, 4 * DAY)).toBe('due');
    expect(lineState(afterRun(p, false, 4 * DAY), 4 * DAY)).toBe('new');
  });

  it('opens at what is due, then what is new', () => {
    const known = { level: 1, due: 10 };
    expect(nextLine(['a', 'b', 'c'], {}, 0)).toBe(0);
    expect(nextLine(['a', 'b', 'c'], { a: known }, 0)).toBe(1);
    expect(nextLine(['a', 'b', 'c'], { a: { level: 1, due: 99 }, c: known }, 20)).toBe(2);
    expect(nextLine(['a'], { a: known }, 0)).toBe(0);
  });

  it('survives damaged storage', () => {
    localStorage.setItem('chess-openings', '{"a":5,"b":{"level":1,"due":2}}');
    expect(Object.keys(readProgress())).toEqual(['b']);
    localStorage.setItem('chess-openings', '{oops');
    expect(saveRun('a', true).a.level).toBe(1);
  });
});
