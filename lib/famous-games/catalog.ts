/** Study games read from the repo's content files, so pages render without a database. */
import { famousGames } from '@/prisma/content/famous-games';
import { famousGameNotes, type FamousGameNotes } from '@/prisma/content/famous-game-notes';
import { deserializeThemes } from '@/lib/puzzles/lichess';
import type { FamousGameDetail } from './types';

export type StudyGame = FamousGameDetail & FamousGameNotes;

export const studyGames: StudyGame[] = famousGames
  .map((g) => ({ ...g, themes: deserializeThemes(g.themes), ...famousGameNotes[g.id] }))
  .sort((a, b) => a.difficulty - b.difficulty || a.year - b.year);

export const findStudyGame = (id: string) => studyGames.find((g) => g.id === id) ?? null;

export function resultLabel(result: string): string {
  if (result === '1-0') return 'White won';
  if (result === '0-1') return 'Black won';
  if (result === '1/2-1/2') return 'Draw';
  return result;
}
