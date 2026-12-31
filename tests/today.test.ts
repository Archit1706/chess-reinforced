import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { authSettled } from '@/lib/auth-settled';
import { catalog } from '@/lib/lessons/catalog';
import { nextLesson } from '@/lib/today/next-lesson';
import { buildPlan, type PlanInput } from '@/lib/today/plan';
import type { TodayDTO } from '@/lib/today/types';
import { useUserStore } from '@/store/user-store';

const now = new Date(2026, 5, 10, 9);
const first = nextLesson()!;
const plan = (over: Partial<PlanInput> = {}) =>
  buildPlan({
    server: { status: 'loading' },
    firstLesson: first,
    returning: false,
    dailyDone: false,
    unfinishedGame: null,
    openings: { due: 0, playedToday: false },
    endgames: { due: 0, playedToday: false },
    now,
    ...over,
  });
const ok = (over: Partial<TodayDTO> = {}): PlanInput['server'] => ({
  status: 'ok',
  data: { reviewsDue: 0, nextLesson: first, lastLessonAt: null, ...over },
});
const item = (p: ReturnType<typeof plan>, id: string) => p.items.find((i) => i.id === id)!;

describe('nextLesson', () => {
  it('goes in teaching order and ends when all are done', () => {
    const slugs = catalog.flatMap((m) => m.lessons.map((l) => l.slug));
    expect(first.path).toContain(slugs[0]);
    expect(nextLesson(new Set(slugs.slice(0, 5)))!.path).toContain(slugs[5]);
    expect(nextLesson(new Set(slugs))).toBeNull();
  });
});

describe('buildPlan', () => {
  it('gives a new visitor a puzzle and the first lesson, before and after loading', () => {
    expect(plan().items).toEqual(plan({ server: ok() }).items);
    expect(plan()).toMatchObject({ done: 0, total: 2 });
    expect(item(plan(), 'lesson').href).toBe(first.path);
    expect(item(plan(), 'review').href).toBeUndefined();
  });

  it('counts reviews only when some are due', () => {
    const p = plan({ server: ok({ reviewsDue: 1 }) });
    expect(p.total).toBe(3);
    expect(item(p, 'review')).toMatchObject({ detail: '1 puzzle is due again', href: '/puzzles?tab=review' });
  });

  it('lists openings only for those who practice them', () => {
    expect(item(plan(), 'openings')).toBeUndefined();
    const due = plan({ openings: { due: 4, playedToday: true } });
    expect(item(due, 'openings')).toMatchObject({ detail: '4 opening lines are due', state: 'todo', href: '/openings/practice' });
    expect(due.total).toBe(3);
    expect(item(plan({ openings: { due: 0, playedToday: true } }), 'openings').state).toBe('done');
  });

  it('ticks a lesson finished today, not yesterday', () => {
    const at = (d: number) => new Date(2026, 5, d, 8).toISOString();
    expect(item(plan({ server: ok({ lastLessonAt: at(10) }) }), 'lesson').state).toBe('done');
    expect(item(plan({ server: ok({ lastLessonAt: at(9) }) }), 'lesson').state).toBe('todo');
  });

  it('puts an unfinished game first', () => {
    const p = plan({ unfinishedGame: { move: 12, color: 'b' } });
    expect(p.items[0]).toMatchObject({ id: 'game', detail: 'Move 12, you’re Black' });
  });

  it('never shows a failed request as nothing due or the first lesson', () => {
    const p = plan({ server: { status: 'error' }, returning: true });
    expect(item(p, 'review').detail).toContain('Couldn’t check');
    expect(item(p, 'lesson').href).toBe('/lessons');
  });

  it('is complete when everything is done', () => {
    const p = plan({ dailyDone: true, server: ok({ nextLesson: null }) });
    expect(p.done).toBe(p.total);
  });
});

describe('authSettled', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.stubEnv('NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY', 'pk_test');
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllEnvs();
    useUserStore.setState({ user: null, authChecked: false });
  });
  const as = (id: string) => useUserStore.setState({ user: { id } as never, authChecked: false });
  const start = () => {
    const done = vi.fn();
    void authSettled().then(done);
    return done;
  };

  it('lets guests through at once', async () => {
    as('guest');
    const done = start();
    await vi.advanceTimersByTimeAsync(0);
    expect(done).toHaveBeenCalled();
  });

  it('holds an account until the session is checked, but not forever', async () => {
    as('account');
    const checked = start();
    await vi.advanceTimersByTimeAsync(1000);
    expect(checked).not.toHaveBeenCalled();
    useUserStore.setState({ authChecked: true });
    await vi.advanceTimersByTimeAsync(0);
    expect(checked).toHaveBeenCalled();

    as('account');
    const blocked = start();
    await vi.advanceTimersByTimeAsync(5001);
    expect(blocked).toHaveBeenCalled();
  });
});
