import type { UserStats } from '@/types/user';
import { mergeStreaks } from './merge-stats';

const COUNTERS = [
  'gamesPlayed',
  'gamesWon',
  'gamesLost',
  'gamesDraw',
  'puzzlesSolved',
  'puzzlesFailed',
] as const;

const percent = (part: number, whole: number) => (whole > 0 ? Math.round((part / whole) * 100) : 0);

/** Whether both hold the same games and puzzles. */
export const sameActivity = (a: UserStats, b: UserStats) => COUNTERS.every((k) => a[k] === b[k]);

/**
 * Put what this device did while it couldn't save on top of the account's stats,
 * which another device may have moved on. `base` is what the two last agreed on.
 */
export function rebaseStats(server: UserStats, base: UserStats, local: UserStats): UserStats {
  const next = { ...server };
  for (const key of COUNTERS) next[key] = server[key] + Math.max(0, local[key] - base[key]);

  const dated = (s: UserStats) => ({ ...s, lastActiveAt: new Date(s.lastActiveAt) });
  const { currentStreak, lastActiveAt } = mergeStreaks(dated(server), dated(local));
  const solvedMore = local.puzzlesSolved + local.puzzlesFailed > base.puzzlesSolved + base.puzzlesFailed;

  return {
    ...next,
    estimatedElo: Math.max(
      100,
      Math.min(3000, server.estimatedElo + local.estimatedElo - base.estimatedElo)
    ),
    winRate: percent(next.gamesWon, next.gamesPlayed),
    puzzleSuccessRate: percent(next.puzzlesSolved, next.puzzlesSolved + next.puzzlesFailed),
    puzzleStreak: solvedMore ? local.puzzleStreak : server.puzzleStreak,
    bestPuzzleStreak: Math.max(server.bestPuzzleStreak, local.bestPuzzleStreak),
    currentStreak,
    longestStreak: Math.max(server.longestStreak, local.longestStreak, currentStreak),
    lastActiveAt,
  };
}
