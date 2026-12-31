'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { Check, ChevronRight, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { DrillPosition, EndgameRef } from '@/lib/endgames/types';
import { dueLines, isKnown, lineState, nextLine } from '@/lib/openings/progress';
import { cn } from '@/lib/utils';
import { useOpeningStore } from '@/store/opening-store';
import { useUserStore } from '@/store/user-store';
import { EndgameDrill } from './EndgameDrill';

const LABEL = { new: 'New', learned: 'Done', due: 'Repeat' } as const;

/** Play each position of one endgame against the engine. Progress is kept as for opening lines. */
export function EndgameTrainer({ positions, all }: { positions: DrillPosition[]; all: EndgameRef[] }) {
  const startSession = useUserStore((s) => s.startSession);
  const { progress, refresh, record } = useOpeningStore();
  const [now, setNow] = useState(0);
  const [run, setRun] = useState({ index: 0, n: 0 });
  const [clean, setClean] = useState(true);
  /** Once the reader is under way, progress arriving from the account mustn't switch positions. */
  const started = useRef(false);
  const position = positions[run.index];
  const ids = positions.map((p) => p.id);

  const open = (index: number) => {
    started.current = true;
    setRun((r) => ({ index, n: r.n + 1 }));
  };

  useEffect(() => {
    startSession();
    refresh();
  }, [startSession, refresh]);

  // Progress comes after the first render: from this browser, then from the account.
  useEffect(() => {
    setNow(Date.now());
    if (started.current) return;
    const asked = new URLSearchParams(window.location.search).get('position');
    const linked = positions.findIndex((p) => p.id.endsWith(`/${asked}`));
    const index = linked >= 0 ? linked : nextLine(positions.map((p) => p.id), progress, Date.now());
    // Starts again even at the same position: whether it is known decides what it shows.
    setRun((r) => ({ index, n: r.n + 1 }));
  }, [positions, progress]);

  const upNext = nextLine(ids, progress, now);
  const allDone = ids.every((id) => lineState(progress[id], now) === 'learned');
  const elsewhere = dueLines(all, progress, now).find((r) => !ids.includes(r.id));

  const wide = 'h-11 flex-1 px-3';
  const again = (
    <Button variant={clean ? 'outline' : 'default'} className={wide} onClick={() => open(run.index)}>
      <RotateCcw className="mr-2 h-4 w-4" />
      {clean ? 'Play it again' : 'Now without help'}
    </Button>
  );
  const next = !clean ? (
    again
  ) : (
    <>
      {!allDone ? (
        <Button className={wide} onClick={() => open(upNext)}>
          Next: {positions[upNext].name}
        </Button>
      ) : (
        <Button className={wide} asChild>
          <Link href={elsewhere?.href ?? '/endgames'}>
            {elsewhere ? 'Next one due' : 'More endgames'}
            <ChevronRight className="ml-1 h-4 w-4" />
          </Link>
        </Button>
      )}
      {again}
    </>
  );

  return (
    <EndgameDrill
      key={run.n}
      position={position}
      known={isKnown(progress[position.id])}
      onStarted={() => {
        started.current = true;
      }}
      onFinished={(wasClean) => {
        setClean(wasClean);
        setNow(Date.now());
        record(position.id, wasClean);
      }}
      onRestart={() => open(run.index)}
      next={next}
    >
      <div>
        <h2 className="text-lg font-bold">Positions</h2>
        <ul className="mt-2 border-t-2 border-foreground">
          {positions.map((p, i) => {
            const state = lineState(progress[p.id], now);
            return (
              <li key={p.id} className="border-b border-border">
                <button
                  type="button"
                  aria-current={i === run.index ? 'true' : undefined}
                  onClick={() => open(i)}
                  className={cn(
                    'flex min-h-11 w-full items-center justify-between gap-3 px-2 py-2 text-left transition-colors hover:bg-muted',
                    i === run.index && 'bg-primary-600/10 font-semibold'
                  )}
                >
                  <span>
                    {p.name}
                    <span className="ml-2 text-sm font-normal text-muted-foreground">
                      {p.target.kind === 'hold' ? 'Draw' : 'Win'}
                    </span>
                  </span>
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
      </div>
    </EndgameDrill>
  );
}
