import type { ModuleDTO } from './types';

/** Mark the reader's finished lessons (by slug) on the catalog. */
export function withProgress(catalog: ModuleDTO[], doneSlugs: string[] | null): ModuleDTO[] {
  if (!doneSlugs) return catalog;
  const done = new Set(doneSlugs);
  return catalog.map((m) => {
    const lessons = m.lessons.map((l) => ({ ...l, completed: done.has(l.slug) }));
    return { ...m, lessons, completedCount: lessons.filter((l) => l.completed).length };
  });
}
