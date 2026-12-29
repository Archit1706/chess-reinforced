import type { ModuleDTO } from './types';

/** Copy the reader's completion marks from an API response onto the catalog. */
export function withProgress(catalog: ModuleDTO[], fromApi: ModuleDTO[] | null): ModuleDTO[] {
  if (!fromApi) return catalog;
  const done = new Set(
    fromApi.flatMap((m) => m.lessons.filter((l) => l.completed).map((l) => l.slug))
  );
  return catalog.map((m) => {
    const lessons = m.lessons.map((l) => ({ ...l, completed: done.has(l.slug) }));
    return { ...m, lessons, completedCount: lessons.filter((l) => l.completed).length };
  });
}
