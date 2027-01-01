'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { useWithOwnIds } from '@/hooks/useOwnLines';
import { dayLabel, nextDueAt, openingsToday } from '@/lib/openings/progress';
import { cn } from '@/lib/utils';
import { useOpeningStore } from '@/store/opening-store';

/** One way in to everything due, across all openings. */
export function PracticeLink({ ids: siteIds }: { ids: string[] }) {
  const ids = useWithOwnIds(siteIds);
  const progress = useOpeningStore((s) => s.progress);
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => setNow(Date.now()), [progress]);

  const due = now === null ? 0 : openingsToday(ids, progress, new Date(now)).due;
  const next = nextDueAt(ids, progress);
  const note = () => {
    if (due > 0) return due === 1 ? '1 line is due.' : `${due} lines are due, from all your openings.`;
    if (now !== null && next !== null) return `Nothing is due. The next line comes back ${dayLabel(next, now)}.`;
    return 'Once you’ve played a line from memory, it comes back here.';
  };

  return (
    <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2">
      <Button
        asChild
        size="lg"
        variant={due > 0 ? 'default' : 'outline'}
        className={cn(due > 0 && 'bg-signal text-ink hover:bg-signal/85')}
      >
        <Link href="/openings/practice">Practice due lines</Link>
      </Button>
      <span className="text-muted-foreground">{note()}</span>
    </div>
  );
}
