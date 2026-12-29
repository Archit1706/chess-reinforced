import { catalog, lessonPath } from '@/lib/lessons/catalog';
import type { NextLesson } from './types';

/** First lesson not in `done`, in teaching order. */
export function nextLesson(done: ReadonlySet<string> = new Set()): NextLesson | null {
  for (const mod of catalog) {
    const lesson = mod.lessons.find((l) => !done.has(l.slug));
    if (lesson) {
      return {
        title: lesson.title,
        path: lessonPath(mod.slug, lesson.slug),
        minutes: lesson.estimatedMinutes,
      };
    }
  }
  return null;
}
