import type { User } from '@prisma/client';

export type StatColumns = Pick<
  User,
  | 'estimatedElo'
  | 'gamesPlayed'
  | 'gamesWon'
  | 'gamesLost'
  | 'gamesDraw'
  | 'puzzlesSolved'
  | 'puzzlesFailed'
  | 'puzzleStreak'
  | 'bestPuzzleStreak'
  | 'currentStreak'
  | 'longestStreak'
  | 'lastActiveAt'
>;

type StreakColumns = Pick<StatColumns, 'currentStreak' | 'lastActiveAt'>;

/** Rating every player starts from; matches the `estimatedElo` default. */
const STARTING_ELO = 800;

const DAY_MS = 24 * 60 * 60 * 1000;

/**
 * A streak is a run of days ending on the last active day. Runs that touch or
 * overlap become one; otherwise the more recent run is the current streak.
 */
export function mergeStreaks(account: StreakColumns, guest: StreakColumns): StreakColumns {
  if (guest.currentStreak === 0) return account;
  if (account.currentStreak === 0) return guest;

  const [earlier, later] =
    account.lastActiveAt <= guest.lastActiveAt ? [account, guest] : [guest, account];
  const run = (s: StreakColumns) => {
    const end = Math.floor(s.lastActiveAt.getTime() / DAY_MS);
    return { start: end - s.currentStreak + 1, end };
  };
  const a = run(earlier);
  const b = run(later);
  const joined = b.start <= a.end + 1;
  return {
    currentStreak: joined ? b.end - Math.min(a.start, b.start) + 1 : later.currentStreak,
    lastActiveAt: later.lastActiveAt,
  };
}

/** Combine what a guest did with the account they sign in to. */
export function mergeStats(account: StatColumns, guest: StatColumns): StatColumns {
  const { currentStreak, lastActiveAt } = mergeStreaks(account, guest);

  return {
    // Ratings move by a fixed step per game, so the guest's change carries over.
    estimatedElo: Math.max(
      100,
      Math.min(3000, account.estimatedElo + guest.estimatedElo - STARTING_ELO)
    ),
    gamesPlayed: account.gamesPlayed + guest.gamesPlayed,
    gamesWon: account.gamesWon + guest.gamesWon,
    gamesLost: account.gamesLost + guest.gamesLost,
    gamesDraw: account.gamesDraw + guest.gamesDraw,
    puzzlesSolved: account.puzzlesSolved + guest.puzzlesSolved,
    puzzlesFailed: account.puzzlesFailed + guest.puzzlesFailed,
    puzzleStreak: Math.max(account.puzzleStreak, guest.puzzleStreak),
    bestPuzzleStreak: Math.max(account.bestPuzzleStreak, guest.bestPuzzleStreak),
    currentStreak,
    longestStreak: Math.max(account.longestStreak, guest.longestStreak, currentStreak),
    lastActiveAt,
  };
}
