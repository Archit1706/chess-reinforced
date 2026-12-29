'use client';

import { useEffect, useState } from 'react';
import { keptPages, loadBundle, type OfflineBundle } from '@/lib/offline/client';

/** Lessons that open without a connection. Plain links: only full page loads work offline. */
export function KeptLessons() {
  const [lessons, setLessons] = useState<OfflineBundle['lessons'] | null>(null);

  useEffect(() => {
    void Promise.all([loadBundle(), keptPages()]).then(([bundle, pages]) =>
      setLessons(bundle?.lessons.filter((l) => pages.has(l.path)) ?? [])
    );
  }, []);

  if (!lessons) return null;
  return (
    <section className="mt-12">
      <h2 className="text-2xl font-bold">Lessons on this device</h2>
      {lessons.length === 0 ? (
        <p className="mt-2 text-muted-foreground">
          None yet. Lessons are kept when you open them, or all at once from Settings.
        </p>
      ) : (
        <ul className="mt-4 grid border-t-2 border-foreground sm:grid-cols-2 sm:gap-x-8">
          {lessons.map((l) => (
            <li key={l.path} className="border-b border-border">
              <a href={l.path} className="block px-1 py-3 font-semibold transition-colors hover:bg-signal hover:text-ink">
                {l.title}
              </a>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
