'use client';

import { useEffect, useState } from 'react';
import { isKnown, lineState } from '@/lib/openings/progress';
import { useOpeningStore } from '@/store/opening-store';

/** "2 of 3 learned" beside an opening in the list. Lines due again are named first. */
export function ProgressNote({ ids }: { ids: string[] }) {
  const progress = useOpeningStore((s) => s.progress);
  const [counts, setCounts] = useState<{ due: number; known: number } | null>(null);
  useEffect(() => {
    const states = ids.map((id) => lineState(progress[id], Date.now()));
    setCounts({
      due: states.filter((s) => s === 'due').length,
      known: ids.filter((id) => isKnown(progress[id])).length,
    });
  }, [ids, progress]);

  if (counts?.due) {
    return <span className="bg-signal px-1.5 font-semibold text-ink">{counts.due} to repeat</span>;
  }
  return <span>{counts?.known ? `${counts.known} of ${ids.length} learned` : `${ids.length} lines`}</span>;
}
