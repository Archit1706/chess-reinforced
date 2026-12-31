'use client';

import { useEffect, useRef, useState } from 'react';
import { Check, ChevronRight, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { TrainerLine } from '@/lib/openings/types';
import { isKnown, lineState, nextLine } from '@/lib/openings/progress';
import { cn } from '@/lib/utils';
import { useOpeningStore } from '@/store/opening-store';
import { useUserStore } from '@/store/user-store';
import { LineDrill, type Phase } from './LineDrill';

const LABEL = { new: 'New', learned: 'Learned', due: 'Repeat' } as const;

/** See each move with its reason, then play the line from memory. */
export function OpeningTrainer({ lines, side }: { lines: TrainerLine[]; side: 'w' | 'b' }) {
  const startSession = useUserStore((s) => s.startSession);
  const { progress, refresh, record } = useOpeningStore();
  const [now, setNow] = useState(0);
  const [run, setRun] = useState<{ index: number; phase: Phase; n: number }>({ index: 0, phase: 'learn', n: 0 });
  const [clean, setClean] = useState(true);
  /** Once the reader is under way, progress arriving from the account mustn't switch lines. */
  const started = useRef(false);
  const line = lines[run.index];

  /** Known lines go straight to the test. */
  const open = (index: number, phase?: Phase) => {
    started.current = true;
    setRun((r) => ({ index, phase: phase ?? (isKnown(progress[lines[index].id]) ? 'test' : 'learn'), n: r.n + 1 }));
  };

  useEffect(() => {
    startSession();
    refresh();
  }, [startSession, refresh]);

  // Progress comes after the first render: from this browser, then from the account.
  useEffect(() => {
    setNow(Date.now());
    if (started.current) return;
    // Links such as /openings/scotch-game?line=mieses open a line.
    const asked = new URLSearchParams(window.location.search).get('line');
    const linked = lines.findIndex((l) => l.id.endsWith(`/${asked}`));
    const index = linked >= 0 ? linked : nextLine(lines.map((l) => l.id), progress, Date.now());
    const phase = isKnown(progress[lines[index].id]) ? 'test' : 'learn';
    setRun((r) => (r.index === index && r.phase === phase ? r : { index, phase, n: r.n + 1 }));
  }, [lines, progress]);

  const finished = (wasClean: boolean) => {
    setClean(wasClean);
    if (run.phase === 'learn') return;
    record(line.id, wasClean);
  };

  const upNext = nextLine(lines.map((l) => l.id), progress, now);
  const allDone = lines.every((l) => lineState(progress[l.id], now) === 'learned');

  const primary = 'h-11 flex-1 px-3';
  const next =
    run.phase === 'learn' ? (
      <Button className={primary} onClick={() => open(run.index, 'test')}>
        Test me
        <ChevronRight className="ml-1 h-4 w-4" />
      </Button>
    ) : !clean ? (
      <>
        <Button className={primary} onClick={() => open(run.index, 'test')}>
          Try again
        </Button>
        <Button variant="outline" className={primary} onClick={() => open(run.index, 'learn')}>
          Show me the moves
        </Button>
      </>
    ) : (
      <>
        {!allDone && (
          <Button className={primary} onClick={() => open(upNext)}>
            Next: {lines[upNext].name}
          </Button>
        )}
        <Button variant="outline" className={primary} onClick={() => open(run.index, 'test')}>
          <RotateCcw className="mr-2 h-4 w-4" />
          Play it again
        </Button>
      </>
    );

  return (
    <LineDrill
      key={run.n}
      line={line}
      side={side}
      phase={run.phase}
      onStarted={() => {
        started.current = true;
      }}
      onFinished={finished}
      onRestart={() => open(run.index, run.phase)}
      next={next}
    >
      <div>
        <h2 className="text-lg font-bold">Lines</h2>
        <ul className="mt-2 border-t-2 border-foreground">
          {lines.map((l, i) => {
            const state = lineState(progress[l.id], now);
            return (
              <li key={l.id} className="border-b border-border">
                <button
                  type="button"
                  aria-current={i === run.index ? 'true' : undefined}
                  onClick={() => open(i)}
                  className={cn(
                    'flex min-h-11 w-full items-center justify-between gap-3 px-2 py-2 text-left transition-colors hover:bg-muted',
                    i === run.index && 'bg-primary-600/10 font-semibold'
                  )}
                >
                  {l.name}
                  <span
                    className={cn(
                      'flex shrink-0 items-center gap-1 text-sm font-normal text-muted-foreground',
                      state === 'due' && 'bg-signal px-1.5 font-semibold text-ink'
                    )}
                  >
                    {state === 'learned' && <Check aria-hidden className="h-4 w-4" />}
                    {LABEL[state]}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
        {allDone && (
          <p className="mt-3 text-sm text-muted-foreground">
            All learned. Each line comes back for a repeat in a few days, then less and less often.
          </p>
        )}
      </div>
    </LineDrill>
  );
}
