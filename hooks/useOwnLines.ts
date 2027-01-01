'use client';

import { useEffect, useMemo } from 'react';
import { ownLineIds, ownLines } from '@/lib/openings/own';
import type { PracticeLine } from '@/lib/openings/types';
import { useOwnOpeningsStore } from '@/store/own-openings-store';

function useOwn() {
  const { openings, refresh } = useOwnOpeningsStore();
  useEffect(refresh, [refresh]);
  return openings;
}

/** The site's lines with the reader's own before them, so that theirs come first where both fit. */
export function useWithOwnLines(lines: PracticeLine[]): PracticeLine[] {
  const openings = useOwn();
  return useMemo(() => (openings.length > 0 ? [...openings.flatMap(ownLines), ...lines] : lines), [openings, lines]);
}

/** The same for their ids only, which doesn't need the moves. */
export function useWithOwnIds(ids: string[]): string[] {
  const openings = useOwn();
  return useMemo(() => (openings.length > 0 ? [...ids, ...ownLineIds(openings)] : ids), [openings, ids]);
}
