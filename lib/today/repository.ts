import { prisma } from '@/lib/db';
import { countDueReviews } from '@/lib/puzzles/repository';
import { nextLesson } from './next-lesson';
import type { TodayDTO } from './types';

export async function getToday(userId: string): Promise<TodayDTO> {
  // New visitors have nothing saved: don't wake the database for the home page.
  if (!userId) return { reviewsDue: 0, nextLesson: nextLesson(), lastLessonAt: null };

  const [reviewsDue, completed] = await Promise.all([
    countDueReviews(userId),
    prisma.lessonProgress.findMany({
      where: { userId, completed: true },
      select: { completedAt: true, lesson: { select: { slug: true } } },
    }),
  ]);
  const latest = Math.max(0, ...completed.map((l) => l.completedAt?.getTime() ?? 0));
  return {
    reviewsDue,
    nextLesson: nextLesson(new Set(completed.map((l) => l.lesson.slug))),
    lastLessonAt: latest ? new Date(latest).toISOString() : null,
  };
}
