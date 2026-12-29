import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { saveId, savedAt } from '@/lib/input';
import { fetchDoneLessons, setLessonComplete } from '@/lib/lessons/client';
import { flushOutbox, pendingSaves, saveJson } from '@/lib/outbox';
import { FALLBACK_PUZZLES, pickSpare } from '@/lib/puzzles/client';
import { popularPuzzles } from '@/lib/puzzles/collections';
import { rebaseStats } from '@/lib/user/rebase-stats';
import { useUserStore } from '@/store/user-store';
import type { UserStats } from '@/types/user';

const stats = (over: Partial<UserStats> = {}): UserStats => ({
  estimatedElo: 1000, gamesPlayed: 10, gamesWon: 5, gamesLost: 5, gamesDraw: 0, winRate: 50,
  puzzlesSolved: 20, puzzlesFailed: 0, puzzleSuccessRate: 100, puzzleStreak: 3, bestPuzzleStreak: 8,
  currentStreak: 2, longestStreak: 6, lastActiveAt: new Date('2026-06-10T10:00:00Z'), ...over,
});

let online = true;
/** What the fake server does with each POST; GET /api/user answers `account`. */
let respond: (url: string, body: Record<string, unknown>) => Response;
let account: { id: string; stats: UserStats } | null;
let received: { url: string; body: Record<string, unknown> }[];
const json = (data: unknown, status = 200) => new Response(JSON.stringify(data), { status });

beforeEach(() => {
  localStorage.clear();
  online = true;
  account = null;
  received = [];
  respond = () => json({});
  vi.stubGlobal('navigator', { get onLine() { return online; } });
  vi.stubGlobal('fetch', async (url: string, init?: RequestInit) => {
    if (!online) throw new TypeError('Failed to fetch');
    if (!init?.method) return url === '/api/user' ? (account ? json(account) : json({}, 401)) : json({}, 500);
    const body = JSON.parse(String(init.body));
    received.push({ url, body });
    return respond(url, body);
  });
  vi.spyOn(console, 'warn').mockImplementation(() => {});
  useUserStore.setState({ user: null, sessionKnown: false, unsavedStats: false, syncedStats: null, sentStats: null });
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

describe('outbox', () => {
  it('sends at once when online', async () => {
    respond = () => json({ id: 'x' });
    expect(await saveJson('/api/games', { pgn: '1. e4' })).toEqual({ status: 'saved', data: { id: 'x' } });
    expect(pendingSaves()).toHaveLength(0);
  });

  it('keeps saves made offline and sends them in order, once', async () => {
    online = false;
    for (const n of [1, 2, 3]) expect((await saveJson('/api/games', { n })).status).toBe('queued');
    online = true;
    await Promise.all([flushOutbox(), flushOutbox()]);
    expect(received.map((r) => r.body.n)).toEqual([1, 2, 3]);
    expect(pendingSaves()).toHaveLength(0);
  });

  it('sends the same id again when the answer was lost', async () => {
    respond = () => { throw new TypeError('connection reset'); };
    await saveJson('/api/games', {});
    respond = () => json({});
    await flushOutbox();
    expect(new Set(received.map((r) => r.body.id)).size).toBe(1);
    expect(saveId(received[0].body.id)).toBeDefined();
  });

  it('keeps a save through a server error without holding up the others', async () => {
    respond = (url) => json({}, url === '/bad' ? 500 : 200);
    expect((await saveJson('/bad', {})).status).toBe('queued');
    expect((await saveJson('/good', {})).status).toBe('saved');
    expect(pendingSaves().map((e) => e.url)).toEqual(['/bad']);
  });

  it('drops a save the server refuses', async () => {
    respond = () => json({}, 400);
    expect((await saveJson('/x', {})).status).toBe('failed');
    expect(pendingSaves()).toHaveLength(0);
  });

  it('answers each of several saves made together', async () => {
    respond = (_, body) => json({ n: body.n });
    const all = await Promise.all([1, 2, 3].map((n) => saveJson<{ n: number }>('/x', { n })));
    expect(all.map((r) => r.status === 'saved' && r.data.n)).toEqual([1, 2, 3]);
  });

  it('holds an account’s saves until its session is confirmed', async () => {
    vi.stubEnv('NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY', 'pk');
    useUserStore.setState({ user: { id: 'anna', stats: stats() } as never });
    expect((await saveJson('/x', {})).status).toBe('queued');
    useUserStore.setState({ user: { id: 'ben', stats: stats() } as never, sessionKnown: true });
    await flushOutbox();
    expect(received).toHaveLength(0);
    useUserStore.setState({ user: { id: 'anna', stats: stats() } as never });
    await flushOutbox();
    expect(received).toHaveLength(1);
  });
});

describe('lessons offline', () => {
  it('remembers what is finished and sends only the last change', async () => {
    online = false;
    expect(await setLessonComplete('a', true)).toBe(true);
    await setLessonComplete('b', true);
    await setLessonComplete('b', false);
    expect(await fetchDoneLessons()).toEqual({ status: 'ok', data: ['a'] });
    online = true;
    await flushOutbox();
    expect(received.map((r) => [r.url, r.body.completed])).toEqual([
      ['/api/lessons/a/complete', true],
      ['/api/lessons/b/complete', false],
    ]);
  });
});

describe('stats earned offline', () => {
  const signIn = (s: UserStats) => {
    account = { id: 'anna', stats: s };
    return useUserStore.getState().fetchUser(true);
  };

  it('are added to what another device did meanwhile', async () => {
    await signIn(stats());
    online = false;
    useUserStore.getState().recordGamePlayed('win');
    await Promise.resolve();
    online = true;
    await signIn(stats({ gamesPlayed: 12, gamesLost: 7, estimatedElo: 980 }));
    expect(useUserStore.getState().user?.stats).toMatchObject({
      gamesPlayed: 13, gamesWon: 6, gamesLost: 7, estimatedElo: 990,
    });
    await vi.waitFor(() => expect(received.at(-1)?.body.gamesPlayed).toBe(13));
    await vi.waitFor(() => expect(useUserStore.getState().unsavedStats).toBe(false));
  });

  it('are not counted twice when they had arrived', async () => {
    await signIn(stats());
    respond = () => { throw new TypeError('connection reset'); };
    useUserStore.getState().recordGamePlayed('win');
    await vi.waitFor(() => expect(received).toHaveLength(1));
    respond = () => json({});
    await signIn(stats({ gamesPlayed: 11, gamesWon: 6, estimatedElo: 1010 }));
    expect(useUserStore.getState().user?.stats.gamesPlayed).toBe(11);
  });

  it('survive a moment when the session isn’t ready', async () => {
    await signIn(stats());
    account = null;
    await useUserStore.getState().fetchUser(true);
    expect(useUserStore.getState().user?.id).toBe('anna');
    await useUserStore.getState().fetchUser(false);
    expect(useUserStore.getState().user?.id).toBe('guest');
  });

  it('continue a streak', () => {
    const local = stats({ currentStreak: 3, lastActiveAt: new Date('2026-06-11T10:00:00Z') });
    expect(rebaseStats(stats(), stats(), local).currentStreak).toBe(3);
  });
});

describe('server checks', () => {
  const now = new Date('2026-06-10T12:00:00Z');
  it('accepts recent times only', () => {
    expect(savedAt('2026-06-09T12:00:00.000Z', now).toISOString()).toBe('2026-06-09T12:00:00.000Z');
    for (const bad of ['2026-06-11T12:00:00Z', '2020-01-01', 'x', 5, undefined]) expect(savedAt(bad, now)).toBe(now);
  });
  it('accepts only UUIDs as ids', () => {
    expect(saveId('../etc')).toBeUndefined();
    expect(saveId(undefined)).toBeUndefined();
  });
});

describe('spare puzzles', () => {
  it('fits the request, and never comes back empty', () => {
    const pool = popularPuzzles(400);
    expect(pool.length).toBe(400);
    const fork = pickSpare(pool, { theme: 'fork', minRating: 900, maxRating: 1500 });
    expect(fork.themes).toContain('fork');
    expect(fork.rating).toBeGreaterThanOrEqual(900);
    expect(pickSpare(FALLBACK_PUZZLES, { exclude: FALLBACK_PUZZLES.map((p) => p.id) })).toBeDefined();
  });
});
