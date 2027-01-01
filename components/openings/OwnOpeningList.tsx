'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import type { OwnOpening } from '@/lib/openings/own';
import { lineId } from '@/lib/openings/replay';
import { useOwnOpeningsStore } from '@/store/own-openings-store';
import { ProgressNote } from './ProgressNote';

export function OwnOpeningList({ openings }: { openings: OwnOpening[] }) {
  return (
    <ul className="border-t-2 border-foreground">
      {openings.map((o) => (
        <li key={o.slug} className="border-b border-border">
          <Link href={`/openings/mine?opening=${o.slug}`} className="group block py-4">
            <span className="flex items-baseline justify-between gap-4">
              <span className="min-w-0 break-words font-display text-xl font-bold tracking-[-0.03em] decoration-signal decoration-4 underline-offset-8 group-hover:underline">
                {o.name}
              </span>
              <span className="shrink-0 text-sm text-muted-foreground">
                <ProgressNote ids={o.lines.map((l) => lineId(o.slug, l.id))} />
              </span>
            </span>
            <span className="mt-1 block text-sm text-muted-foreground">Playing {o.side === 'w' ? 'White' : 'Black'}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

/** On the page with all openings: the reader's own, or the way to add one. */
export function OwnOpenings() {
  const { openings, refresh } = useOwnOpeningsStore();
  useEffect(refresh, [refresh]);
  const link =
    'font-medium text-primary-600 underline decoration-1 underline-offset-4 hover:decoration-2 dark:text-primary-300';
  if (openings.length === 0) {
    return (
      <p className="mt-2">
        <Link href="/openings/mine" className={link}>
          Add your own lines from a PGN
        </Link>
      </p>
    );
  }
  return (
    <section className="mt-10">
      <div className="mb-4 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h2 className="text-2xl font-bold sm:text-3xl">Your own openings</h2>
        <Link href="/openings/mine" className={link}>
          Add or change
        </Link>
      </div>
      <OwnOpeningList openings={openings} />
    </section>
  );
}
