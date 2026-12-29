/**
 * Server-side user/progress persistence (Prisma).
 *
 * The DB stores stats as flat columns; `winRate` and `puzzleSuccessRate` are
 * derived on read so they can never drift out of sync.
 */

import type { User as DbUser } from '@prisma/client';
import { prisma } from '@/lib/db';
import { ensureGuestId, getSignedInUser } from '@/lib/viewer';
import type { User, UserStats } from '@/types/user';

function computeWinRate(won: number, played: number): number {
  return played > 0 ? Math.round((won / played) * 100) : 0;
}

function computePuzzleSuccessRate(solved: number, failed: number): number {
  const total = solved + failed;
  return total > 0 ? Math.round((solved / total) * 100) : 0;
}

/** Map a DB row to the client `User` DTO, computing derived stats. */
export function mapUserToDTO(row: DbUser): User {
  const stats: UserStats = {
    estimatedElo: row.estimatedElo,
    gamesPlayed: row.gamesPlayed,
    gamesWon: row.gamesWon,
    gamesLost: row.gamesLost,
    gamesDraw: row.gamesDraw,
    winRate: computeWinRate(row.gamesWon, row.gamesPlayed),
    puzzlesSolved: row.puzzlesSolved,
    puzzlesFailed: row.puzzlesFailed,
    puzzleSuccessRate: computePuzzleSuccessRate(row.puzzlesSolved, row.puzzlesFailed),
    puzzleStreak: row.puzzleStreak,
    bestPuzzleStreak: row.bestPuzzleStreak,
    currentStreak: row.currentStreak,
    longestStreak: row.longestStreak,
    lastActiveAt: row.lastActiveAt,
  };
  return {
    id: row.id,
    username: row.username,
    displayName: row.displayName ?? undefined,
    createdAt: row.createdAt,
    stats,
  };
}

/** The signed-in user's profile + stats, provisioning on first access. */
export async function getCurrentUserDTO(): Promise<User | null> {
  const row = await getSignedInUser();
  return row ? mapUserToDTO(row) : null;
}

/** Columns a client is allowed to write via the progress endpoint, with bounds. */
const WRITABLE_STAT_FIELDS: { name: keyof UserStats; min: number; max: number }[] = [
  { name: 'estimatedElo', min: 100, max: 3500 },
  { name: 'gamesPlayed', min: 0, max: 1_000_000 },
  { name: 'gamesWon', min: 0, max: 1_000_000 },
  { name: 'gamesLost', min: 0, max: 1_000_000 },
  { name: 'gamesDraw', min: 0, max: 1_000_000 },
  { name: 'puzzlesSolved', min: 0, max: 1_000_000 },
  { name: 'puzzlesFailed', min: 0, max: 1_000_000 },
  { name: 'puzzleStreak', min: 0, max: 100_000 },
  { name: 'bestPuzzleStreak', min: 0, max: 100_000 },
  { name: 'currentStreak', min: 0, max: 100_000 },
  { name: 'longestStreak', min: 0, max: 100_000 },
];

/**
 * Persist stats for the signed-in user or this browser's guest. Only whitelisted,
 * integer-valued fields are written, each clamped to a sane range.
 *
 * `asGuest` says whose stats the browser sent. Returns null when that isn't who
 * the request belongs to: right after sign-in the browser may still hold guest
 * stats, and they must not overwrite the account's.
 */
export async function saveCurrentUserStats(
  partial: Partial<UserStats>,
  asGuest: boolean
): Promise<User | null> {
  const user = await getSignedInUser();
  if (asGuest === Boolean(user)) return null;
  const id = user?.id ?? (await ensureGuestId());

  const data: Record<string, number | Date> = {};
  for (const { name, min, max } of WRITABLE_STAT_FIELDS) {
    const value = partial[name];
    if (typeof value === 'number' && Number.isFinite(value)) {
      data[name] = Math.max(min, Math.min(max, Math.round(value)));
    }
  }
  // Always advance activity time on a save.
  const lastActiveAt = new Date(partial.lastActiveAt ?? Date.now());
  data.lastActiveAt = Number.isNaN(lastActiveAt.getTime()) ? new Date() : lastActiveAt;

  const updated = await prisma.user.update({ where: { id }, data });
  return mapUserToDTO(updated);
}
