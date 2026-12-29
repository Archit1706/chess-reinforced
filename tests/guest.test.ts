import { afterEach, describe, expect, it, vi } from 'vitest';
import { mergeStats, type StatColumns } from '@/lib/user/merge-stats';
import { useUserStore } from '@/store/user-store';

const day = (d: number) => new Date(Date.UTC(2026, 0, d, 12));
const stats = (over: Partial<StatColumns> = {}): StatColumns => ({
  estimatedElo: 800,
  gamesPlayed: 0,
  gamesWon: 0,
  gamesLost: 0,
  gamesDraw: 0,
  puzzlesSolved: 0,
  puzzlesFailed: 0,
  puzzleStreak: 0,
  bestPuzzleStreak: 0,
  currentStreak: 0,
  longestStreak: 0,
  lastActiveAt: day(10),
  ...over,
});

describe('mergeStats', () => {
  it('gives a new account exactly what the guest had', () => {
    const guest = stats({ estimatedElo: 830, gamesPlayed: 3, gamesWon: 3, puzzlesSolved: 7, currentStreak: 2, longestStreak: 4 });
    expect(mergeStats(stats(), guest)).toEqual(guest);
  });

  it('adds to an existing account', () => {
    const merged = mergeStats(
      stats({ estimatedElo: 1200, gamesPlayed: 10, bestPuzzleStreak: 9 }),
      stats({ estimatedElo: 790, gamesPlayed: 1, gamesLost: 1, bestPuzzleStreak: 3 })
    );
    expect(merged).toMatchObject({ estimatedElo: 1190, gamesPlayed: 11, gamesLost: 1, bestPuzzleStreak: 9 });
  });

  it.each([
    ['continues the next day', [5, 9], [1, 10], 6],
    ['counts a shared day once', [5, 10], [1, 10], 5],
    ['restarts after a gap', [5, 5], [2, 10], 2],
    ['ignores a guest with no streak', [5, 9], [0, 10], 5],
    ['works when the guest came first', [1, 10], [3, 9], 4],
  ])('streak: %s', (_name, [a, aDay], [g, gDay], expected) => {
    const merged = mergeStats(
      stats({ currentStreak: a, lastActiveAt: day(aDay) }),
      stats({ currentStreak: g, lastActiveAt: day(gDay) })
    );
    expect(merged.currentStreak).toBe(expected);
    expect(merged.longestStreak).toBeGreaterThanOrEqual(expected);
  });
});

describe('fetchUser', () => {
  afterEach(() => vi.unstubAllGlobals());
  const respond = (status: number, body: unknown = {}) =>
    vi.stubGlobal('fetch', async () => new Response(JSON.stringify(body), { status }));
  const store = () => useUserStore.getState();

  it('keeps a guest’s stats on a signed-out page load', async () => {
    useUserStore.setState({ user: null });
    respond(401);
    await store().fetchUser();
    store().updateStats({ puzzlesSolved: 4 });
    await store().fetchUser();
    expect(store().user?.stats.puzzlesSolved).toBe(4);
  });

  it('starts clean after signing out, but not when the server fails', async () => {
    respond(200, { ...store().user, id: 'account' });
    await store().fetchUser();
    expect(store().user?.id).toBe('account');
    respond(500);
    await store().fetchUser();
    expect(store().user?.id).toBe('account');
    respond(401);
    await store().fetchUser();
    expect(store().user).toMatchObject({ id: 'guest', stats: { puzzlesSolved: 0 } });
  });
});
