/**
 * Client-side lesson access. Never throws, so the UI can show a friendly state.
 */

import { loadJson, type Loaded } from '@/lib/load';
import { currentOwner, pendingSaves, saveJson } from '@/lib/outbox';
import type { ModuleDTO } from './types';

/** Finished lessons as last seen, for reading offline. */
const KEY = 'chess-lessons-done';

function remembered(): string[] | null {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? 'null') as {
      owner: string;
      slugs: string[];
    } | null;
    return saved?.owner === currentOwner() && Array.isArray(saved.slugs) ? saved.slugs : null;
  } catch {
    return null;
  }
}

function remember(slugs: string[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify({ owner: currentOwner(), slugs }));
  } catch {
    /* storage disabled */
  }
}

const mark = (slugs: string[], slug: string, done: boolean) =>
  done ? [...new Set([...slugs, slug])] : slugs.filter((s) => s !== slug);

const completeUrl = (slug: string) => `/api/lessons/${slug}/complete`;

/** Slugs of the reader's finished lessons. Offline: what this device last knew. */
export async function fetchDoneLessons(): Promise<Loaded<string[]>> {
  const result = await loadJson<ModuleDTO[]>('/api/lessons');
  if (result.status !== 'ok') {
    const slugs = remembered();
    return slugs ? { status: 'ok', data: slugs } : result;
  }
  const lessons = result.data.flatMap((m) => m.lessons);
  const slugs = pendingSaves().reduce(
    (done, save) => {
      const lesson = lessons.find((l) => completeUrl(l.slug) === save.url);
      return lesson ? mark(done, lesson.slug, save.body.completed === true) : done;
    },
    lessons.filter((l) => l.completed).map((l) => l.slug)
  );
  remember(slugs);
  return { status: 'ok', data: slugs };
}

/** Persist completion (offline, once back online). False if it was refused. */
export async function setLessonComplete(slug: string, completed: boolean): Promise<boolean> {
  const result = await saveJson(completeUrl(slug), { completed }, { replace: true });
  if (result.status === 'failed') return false;
  remember(mark(remembered() ?? [], slug, completed));
  return true;
}
