/** The real-game positions that close a lesson. Server-only: puzzles are read from disk. */
import { lessonPractice } from '@/prisma/content/lesson-practice';
import { practicePuzzles, puzzleThemePath, type CollectionPuzzle } from '@/lib/puzzles/collections';

export function practiceFor(slug: string): CollectionPuzzle[] {
  const p = lessonPractice[slug];
  return p ? practicePuzzles(p.themes, p) : [];
}

/** Where to find more of the same. */
export function morePractice(slug: string): string | null {
  const more = lessonPractice[slug]?.more;
  return more ? puzzleThemePath(more) : null;
}
