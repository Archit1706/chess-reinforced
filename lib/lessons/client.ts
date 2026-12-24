/**
 * Client-side lesson access. Never throws, so the UI can show a friendly state.
 */

import { loadJson } from '@/lib/load';
import type { LessonDetail, ModuleDTO } from './types';

export const fetchModules = () => loadJson<ModuleDTO[]>('/api/lessons');

export const fetchLesson = (slug: string) =>
  loadJson<LessonDetail>(`/api/lessons/${encodeURIComponent(slug)}`);

/** Persist completion; returns the new completed state, or null on failure. */
export async function setLessonComplete(
  slug: string,
  completed: boolean
): Promise<boolean | null> {
  try {
    const res = await fetch(`/api/lessons/${slug}/complete`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ completed }),
    });
    if (!res.ok) throw new Error(`status ${res.status}`);
    const data = (await res.json()) as { completed: boolean };
    return data.completed;
  } catch (error) {
    console.warn('Failed to save lesson progress:', error);
    return null;
  }
}
