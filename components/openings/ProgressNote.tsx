'use client';

import { useEffect, useState } from 'react';
import { lineState, readProgress } from '@/lib/openings/progress';

/** "2 of 3 learned" beside an opening in the list. Lines due again are named first. */
export function ProgressNote({ ids }: { ids: string[] }) {
  const [counts, setCounts] = useState<{ due: number; known: number } | null>(null);
  useEffect(() => {
    const progress = readProgress();
    const states = ids.map((id) => lineState(progress[id], Date.now()));
    setCounts({
      due: states.filter((s) => s === 'due').length,
      known: states.filter((s) => s !== 'new').length,
    });
  }, [ids]);

  if (counts?.due) {
    return <span className="bg-signal px-1.5 font-semibold text-ink">{counts.due} to repeat</span>;
  }
  return <span>{counts?.known ? `${counts.known} of ${ids.length} learned` : `${ids.length} lines`}</span>;
}
