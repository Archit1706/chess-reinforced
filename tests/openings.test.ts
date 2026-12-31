import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { openingLines, openings, practiceLines } from '@/lib/openings/lines';
import { afterRun, dayLabel, dueLines, lineState, mergeServer, nextDueAt, nextLine, openingsToday, pickDue, readProgress, unsentLines, writeProgress, type SyncedLine } from '@/lib/openings/progress';
import { parseLines } from '@/lib/openings/repository';
import { numbered } from '@/lib/openings/types';
import { useOpeningStore } from '@/store/opening-store';
import { useUserStore } from '@/store/user-store';

vi.mock('@/lib/db', () => ({ prisma: {} }));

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
    expect(p).toMatchObject({ level: 1, due: DAY });
    p = afterRun(p, true, DAY);
    expect(p).toMatchObject({ level: 2, due: 4 * DAY });
    expect(afterRun(p, true, 2 * DAY)).toEqual(p); // early repeat
    expect(lineState(p, 2 * DAY)).toBe('learned');
    expect(lineState(p, 4 * DAY)).toBe('due');
    expect(lineState(afterRun(p, false, 4 * DAY), 4 * DAY)).toBe('due');
  });

  it('practices what is due, longest overdue first, mixing openings', () => {
    const line = (id: string) => ({ id, opening: id[0] });
    const lines = ['a1', 'a2', 'b1', 'b2', 'c1'].map(line);
    const progress = {
      a1: { level: 1, due: 5 },
      a2: { level: 2, due: 6 },
      b1: { level: 1, due: 7 },
      b2: { level: 1, due: 99 },
    };
    const due = dueLines(lines, progress, 10);
    expect(due.map((l) => l.id)).toEqual(['a1', 'a2', 'b1']);
    expect(pickDue(due)?.id).toBe('a1');
    expect(pickDue(due, line('a1'))?.id).toBe('b1');
    expect(pickDue(due.slice(0, 2), line('a1'))?.id).toBe('a2');
    expect(pickDue([line('a1')], line('a1'))?.id).toBe('a1');
    expect(pickDue([])).toBeUndefined();
    // A slip stays on the list, behind the others.
    const slipped = { ...progress, a1: afterRun(progress.a1, false, 10) };
    expect(dueLines(lines, slipped, 10).map((l) => l.id)).toEqual(['a2', 'b1', 'a1']);
    expect(nextDueAt(['a1', 'b2', 'c1'], { b2: progress.b2 })).toBe(99);
    expect(nextDueAt(['c1'], progress)).toBeNull();
  });

  it('says when a line comes back, and what the home page should list', () => {
    const now = new Date(2026, 5, 10, 21);
    const at = (d: number, h: number) => new Date(2026, 5, d, h).getTime();
    expect(dayLabel(at(10, 23), +now)).toBe('later today');
    expect(dayLabel(at(11, 1), +now)).toBe('tomorrow');
    expect(dayLabel(at(13, 23), +now)).toBe('in 3 days');
    const progress = { a: { level: 1, due: at(11, 9), at: at(10, 9) }, gone: { level: 1, due: 1 } };
    expect(openingsToday(['a', 'b'], progress, now)).toEqual({ due: 0, playedToday: true });
    expect(openingsToday(['a', 'b'], progress, new Date(2026, 5, 11, 10))).toEqual({ due: 1, playedToday: false });
  });

  it('has no opening whose page the practice page would hide', () => {
    expect(openings.map((o) => o.slug)).not.toContain('practice');
    const lines = practiceLines();
    expect(new Set(lines.map((l) => l.id)).size).toBe(lines.length);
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
    expect(Object.keys(readProgress('guest'))).toEqual(['b']);
    localStorage.setItem('chess-openings', '{oops');
    expect(readProgress('guest')).toEqual({});
  });
});

describe('account sync', () => {
  const run = (level: number, at: number, unsent = true) => ({ level, due: at + DAY, at, ...(unsent && { unsent }) });
  const wire = (id: string, level: number, at: number): SyncedLine => ({ id, level, due: at + DAY, at });

  beforeEach(() => localStorage.clear());

  it('moves lines learned before signing in into the account, once', () => {
    localStorage.setItem('chess-openings', JSON.stringify({ a: { level: 2, due: 9 }, b: run(1, 50) }));
    writeProgress('anna', { b: run(3, 99, false) });
    const own = readProgress('anna');
    expect(own.a).toEqual({ level: 2, due: 9, at: 0, unsent: true });
    expect(own.b.level).toBe(3);
    expect(readProgress('guest')).toEqual({});
    expect(readProgress('ben')).toEqual({});
  });

  it('lets the latest run win and keeps one finished meanwhile', () => {
    const local = { a: run(1, 10), b: run(1, 30), gone: run(1, 5), mine: run(1, 70) };
    const sent = [wire('a', 1, 10), wire('b', 1, 20), wire('gone', 1, 5)];
    const merged = mergeServer(local, [wire('a', 4, 40), wire('b', 1, 20), wire('c', 2, 1)], sent);
    expect(merged.a).toEqual({ level: 4, due: 40 + DAY, at: 40 });
    expect(merged.c.level).toBe(2);
    expect(unsentLines(merged).map((l) => l.id)).toEqual(['b', 'mine']);
  });

  it('accepts only known lines and believable times', () => {
    const now = 1000 * DAY;
    const ok = { id: 'caro-kann/advance', level: 2, due: now, at: now };
    expect(parseLines([ok, ok, { ...ok, id: 'x/y' }, { ...ok, level: 'a' }, null, 5], now)).toEqual([ok]);
    expect(parseLines([{ ...ok, at: now * 9, due: now * 9 }], now)[0]).toMatchObject({ at: now, due: now + 61 * DAY });
    expect(parseLines('x', now)).toEqual([]);
  });

  describe('store', () => {
    let status = 200;
    let bodies: { owner: string; lines: SyncedLine[] }[];
    const account = new Map<string, SyncedLine>();
    const store = () => useOpeningStore.getState();

    beforeEach(() => {
      status = 200;
      bodies = [];
      account.clear();
      vi.stubGlobal('fetch', async (_: string, init?: RequestInit) => {
        if (!init?.method) return new Response('{}', { status: 401 });
        const body = JSON.parse(String(init.body));
        bodies.push(body);
        if (status !== 200) return new Response('{}', { status });
        for (const l of body.lines) account.set(l.id, l);
        return new Response(JSON.stringify({ lines: [...account.values()] }));
      });
      useUserStore.setState({ user: { id: 'anna' } as never, sessionKnown: true });
      useOpeningStore.setState({ progress: {} });
    });
    afterEach(() => vi.unstubAllGlobals());

    it('keeps a run until the account has it', async () => {
      status = 503; // the table isn't there yet
      store().record('a', true);
      expect(await store().sync()).toBe(false);
      expect(unsentLines(readProgress('anna'))).toHaveLength(1);
      status = 200;
      expect(await store().sync({ onlyUnsent: true })).toBe(true);
      expect(unsentLines(readProgress('anna'))).toHaveLength(0);
      const calls = bodies.length;
      await store().sync({ onlyUnsent: true });
      expect(bodies).toHaveLength(calls);
    });

    it('shows what another browser learned', async () => {
      account.set('b', wire('b', 2, 5));
      await store().sync();
      expect(store().progress.b.level).toBe(2);
    });

    it('never sends a guest’s lines, or anyone’s before the session is known', async () => {
      useUserStore.setState({ user: { id: 'guest' } as never });
      store().record('a', true);
      await store().sync();
      vi.stubEnv('NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY', 'pk');
      useUserStore.setState({ user: { id: 'anna' } as never, sessionKnown: false });
      await store().sync();
      vi.unstubAllEnvs();
      expect(bodies).toHaveLength(0);
    });
  });
});
