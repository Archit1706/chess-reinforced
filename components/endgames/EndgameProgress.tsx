'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import type { EndgameRef } from '@/lib/endgames/types';
import { dayLabel, dueLines, isKnown, lineState, nextDueAt } from '@/lib/openings/progress';
import { cn } from '@/lib/utils';
import { useOpeningStore } from '@/store/opening-store';

/** Null until the browser's progress has been read, so the first render matches the server's. */
function useNow() {
  const progress = useOpeningStore((s) => s.progress);
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => setNow(Date.now()), [progress]);
  return { progress, now };
}

/** "2 of 3 done" beside an endgame in the list. Positions due again are named first. */
export function EndgameNote({ ids }: { ids: string[] }) {
  const { progress, now } = useNow();
  const due = now === null ? 0 : ids.filter((id) => lineState(progress[id], now) === 'due').length;
  const known = now === null ? 0 : ids.filter((id) => isKnown(progress[id])).length;
  if (due > 0) return <span className="bg-signal px-1.5 font-semibold text-ink">{due} to repeat</span>;
  return <span>{known > 0 ? `${known} of ${ids.length} done` : `${ids.length} positions`}</span>;
}

/** The way on: what is due, else the first position not done yet. */
export function EndgameStart({ all }: { all: EndgameRef[] }) {
  const { progress, now } = useNow();
  const refresh = useOpeningStore((s) => s.refresh);
  useEffect(() => refresh(), [refresh]);

  const due = now === null ? [] : dueLines(all, progress, now);
  const fresh = now === null ? all[0] : all.find((r) => !progress[r.id]);
  const target = due[0] ?? fresh;
  const next = nextDueAt(all.map((r) => r.id), progress);
  const begun = all.some((r) => progress[r.id]);

  return (
    <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2">
      {target && (
        <Button asChild size="lg" className={cn(due.length > 0 && 'bg-signal text-ink hover:bg-signal/85')}>
          <Link href={target.href}>{due.length > 0 ? 'Repeat what’s due' : begun ? 'Carry on' : 'Start with the first'}</Link>
        </Button>
      )}
      <span className="text-muted-foreground">
        {due.length > 0
          ? due.length === 1 ? '1 position is due.' : `${due.length} positions are due.`
          : begun && now !== null && next !== null
            ? `Nothing is due. The next one comes back ${dayLabel(next, now)}.`
            : 'Positions you have done come back for a repeat after a day, then less and less often.'}
      </span>
    </div>
  );
}
