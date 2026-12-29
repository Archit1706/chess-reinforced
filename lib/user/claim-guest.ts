/** Moves everything a guest saved into an account, then removes the guest. */

import type { User } from '@prisma/client';
import { prisma } from '@/lib/db';
import { mergeStats } from './merge-stats';

/**
 * Returns the updated account, or null when the guest never saved anything or
 * was already moved. The row lock makes parallel requests right after sign-in
 * wait, so nothing is counted twice and none of them read half-moved data.
 */
export function claimGuest(guestUsername: string, userId: string): Promise<User | null> {
  return prisma.$transaction(
    async (tx) => {
      const locked = await tx.$queryRaw<{ id: string }[]>`
        SELECT id FROM "User" WHERE username = ${guestUsername} AND "clerkId" IS NULL FOR UPDATE`;
      const guestId = locked[0]?.id;
      if (!guestId || guestId === userId) return null;
      // Also lock the account: a second browser may be signing in to it now.
      await tx.$queryRaw`SELECT id FROM "User" WHERE id = ${userId} FOR UPDATE`;

      const move = { where: { userId: guestId }, data: { userId } };
      await tx.gameHistory.updateMany(move);
      await tx.puzzleAttempt.updateMany(move);
      await tx.puzzleRushScore.updateMany(move);

      // One row per lesson: a completed one wins.
      const [guestLessons, ownLessons] = await Promise.all([
        tx.lessonProgress.findMany({ where: { userId: guestId } }),
        tx.lessonProgress.findMany({ where: { userId } }),
      ]);
      const ownByLesson = new Map(ownLessons.map((l) => [l.lessonId, l]));
      const dropLessons = guestLessons.flatMap((l) => {
        const own = ownByLesson.get(l.lessonId);
        if (!own) return [];
        return l.completed && !own.completed ? [own.id] : [l.id];
      });
      await tx.lessonProgress.deleteMany({ where: { id: { in: dropLessons } } });
      await tx.lessonProgress.updateMany(move);

      // One schedule per puzzle: the latest attempt wins.
      const guestReviews = await tx.puzzleReview.findMany({ where: { userId: guestId } });
      const ownReviews = await tx.puzzleReview.findMany({
        where: { userId, puzzleId: { in: guestReviews.map((r) => r.puzzleId) } },
      });
      const ownByPuzzle = new Map(ownReviews.map((r) => [r.puzzleId, r]));
      const dropReviews = guestReviews.flatMap((r) => {
        const own = ownByPuzzle.get(r.puzzleId);
        if (!own) return [];
        return r.updatedAt > own.updatedAt ? [own.id] : [r.id];
      });
      await tx.puzzleReview.deleteMany({ where: { id: { in: dropReviews } } });
      await tx.puzzleReview.updateMany(move);

      const guest = await tx.user.findUniqueOrThrow({ where: { id: guestId } });
      const account = await tx.user.findUniqueOrThrow({ where: { id: userId } });
      const merged = await tx.user.update({
        where: { id: userId },
        data: mergeStats(account, guest),
      });
      await tx.user.delete({ where: { id: guestId } });
      return merged;
    },
    { timeout: 15_000, maxWait: 5_000 }
  );
}
