import { beforeEach, describe, expect, it, vi, afterEach } from 'vitest';
import { liveStreak, streakAfterActivity, trailingStreak } from '@/lib/streak';
import { useUserStore } from '@/store/user-store';

const day = (d: number) => new Date(2026, 2, d, 12);

describe('streak rules', () => {
  it('counts the first active day', () => {
    expect(streakAfterActivity(0, day(10), day(10))).toBe(1);
  });
  it('holds within a day, grows the next, restarts after a gap', () => {
    expect(streakAfterActivity(3, day(10), day(10))).toBe(3);
    expect(streakAfterActivity(3, day(10), day(11))).toBe(4);
    expect(streakAfterActivity(3, day(10), day(12))).toBe(1);
  });
  it('shows a lapsed streak as zero', () => {
    expect(liveStreak(5, day(10), day(11))).toBe(5);
    expect(liveStreak(5, day(10), day(12))).toBe(0);
  });
  it('keeps yesterday’s streak alive until today ends', () => {
    expect(trailingStreak([0, 1, 2, 0])).toBe(2);
    expect(trailingStreak([1, 1, 1])).toBe(3);
    expect(trailingStreak([1, 0, 0])).toBe(0);
    expect(trailingStreak([])).toBe(0);
  });
});

describe('user store streak', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(day(10));
    useUserStore.setState({ user: null });
    useUserStore.getState().startSession();
  });
  afterEach(() => vi.useRealTimers());

  const streak = () => useUserStore.getState().user!.stats.currentStreak;

  it('runs 1, 2 and then lapses', () => {
    useUserStore.getState().recordPuzzleSolved(true);
    expect(streak()).toBe(1);

    vi.setSystemTime(day(11));
    useUserStore.getState().recordPuzzleSolved(true);
    expect(streak()).toBe(2);

    vi.setSystemTime(day(14));
    useUserStore.getState().startSession();
    expect(streak()).toBe(0);
    expect(useUserStore.getState().user!.stats.longestStreak).toBe(2);
  });
});
