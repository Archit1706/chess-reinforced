'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { Chess } from 'chess.js';
import { ChevronRight } from 'lucide-react';
import { ChessBoard, StatusPlate } from '@/components/chess';
import { Button } from '@/components/ui/button';
import { useWithOwnLines } from '@/hooks/useOwnLines';
import { authSettled } from '@/lib/auth-settled';
import { dayLabel, dueLines, isKnown, nextDueAt, pickDue } from '@/lib/openings/progress';
import type { PracticeLine } from '@/lib/openings/types';
import { cn } from '@/lib/utils';
import { useOpeningStore } from '@/store/opening-store';
import { useUserStore } from '@/store/user-store';
import { LineDrill, type Phase } from './LineDrill';

const startGame = new Chess();
const START = startGame.fen();

interface Run {
  line: PracticeLine;
  phase: Phase;
  /** Known before this run, so it is a repeat and not a first success. */
  repeat: boolean;
  n: number;
}

const fullName = (line: PracticeLine) => `${line.opening}: ${line.name}`;

/**
 * Every due line, one after another. There is no queue to keep: what comes next
 * follows from the stored progress, so leaving halfway loses nothing.
 */
export function OpeningPractice({ lines: siteLines }: { lines: PracticeLine[] }) {
  const lines = useWithOwnLines(siteLines);
  const startSession = useUserStore((s) => s.startSession);
  const { progress, refresh, record, sync } = useOpeningStore();
  const [now, setNow] = useState(0);
  const [run, setRun] = useState<Run | null>(null);
  /** How the last run from memory went; null while one is being played. */
  const [clean, setClean] = useState<boolean | null>(null);
  const [done, setDone] = useState(0);
  const [account, setAccount] = useState<'checking' | 'read' | 'failed'>('checking');
  /** Once the reader is under way, progress arriving from the account mustn't switch lines. */
  const started = useRef(false);

  const open = (line: PracticeLine, phase: Phase = 'test') => {
    started.current = true;
    setClean(null);
    setRun((r) => ({ line, phase, repeat: isKnown(progress[line.id]), n: (r?.n ?? 0) + 1 }));
  };

  useEffect(() => {
    let active = true;
    startSession();
    refresh();
    void authSettled()
      .then(() => sync())
      .then((reached) => active && setAccount(reached ? 'read' : 'failed'));
    return () => {
      active = false;
    };
  }, [startSession, refresh, sync]);

  useEffect(() => {
    const time = Date.now();
    setNow(time);
    if (started.current) return;
    const line = pickDue(dueLines(lines, progress, time));
    setRun((r) => {
      if (!line) return null;
      if (r?.line.id === line.id) return r;
      return { line, phase: 'test', repeat: isKnown(progress[line.id]), n: (r?.n ?? 0) + 1 };
    });
  }, [lines, progress]);

  const next = nextDueAt(lines.map((l) => l.id), progress);

  if (!run) {
    const checking = now === 0 || account === 'checking';
    const nothing =
      next === null
        ? { title: 'Nothing to repeat yet', detail: 'Pick an opening and play one line from memory. It comes back here the next day.' }
        : { title: 'Nothing is due', detail: `The next line comes back ${dayLabel(next, now)}. Until then, you could learn a new one.` };
    if (account === 'failed') {
      nothing.title = 'Nothing due on this device';
      nothing.detail = 'Your account couldn’t be reached, so lines learned elsewhere may be missing.';
    }
    return (
      <div className="board-stage">
        <StatusPlate
          className="stage-head min-h-[7.75rem] lg:min-h-[9.5rem]"
          {...(checking ? { title: 'Finding your lines…', detail: 'One moment.' } : nothing)}
        />
        <div aria-hidden className="stage-board">
          <ChessBoard boardWidth={800} customFen={START} localGame={startGame} interactive={false} />
        </div>
        <div className="stage-foot">
          <Button asChild className="h-11 w-full">
            <Link href="/openings">Choose an opening</Link>
          </Button>
        </div>
      </div>
    );
  }

  const due = dueLines(lines, progress, now);
  const following = pickDue(due, run.line);

  const finished = (wasClean: boolean) => {
    if (run.phase === 'learn') return;
    setClean(wasClean);
    if (wasClean) setDone(done + 1);
    record(run.line.id, wasClean);
  };

  const primary = 'h-11 flex-1 px-3';
  const nextLine = following && following.id !== run.line.id && (
    <Button className={primary} onClick={() => open(following)}>
      Next line
      <ChevronRight className="ml-1 h-4 w-4" />
    </Button>
  );
  const buttons =
    run.phase === 'learn' ? (
      <Button className={primary} onClick={() => open(run.line)}>
        Test me
        <ChevronRight className="ml-1 h-4 w-4" />
      </Button>
    ) : clean ? (
      nextLine || (
        <Button asChild className={primary}>
          <Link href="/openings">Learn a new line</Link>
        </Button>
      )
    ) : (
      <>
        {nextLine || (
          <Button className={primary} onClick={() => open(run.line)}>
            Try again
          </Button>
        )}
        <Button variant="outline" className={primary} onClick={() => open(run.line, 'learn')}>
          Show me the moves
        </Button>
      </>
    );

  return (
    <LineDrill
      key={run.n}
      line={{ ...run.line, name: fullName(run.line) }}
      side={run.line.side}
      phase={run.phase}
      repeat={run.repeat}
      onStarted={() => {
        started.current = true;
      }}
      onFinished={finished}
      onRestart={() => open(run.line, run.phase)}
      next={buttons}
    >
      <div>
        <h2 className="text-lg font-bold" aria-live="polite">
          {due.length === 0 ? 'All done' : due.length === 1 ? '1 line to go' : `${due.length} lines to go`}
        </h2>
        {due.length === 0 && next !== null ? (
          <p className="mt-1 text-muted-foreground">
            {done === 1 ? 'You repeated 1 line.' : `You repeated ${done} lines.`} The next one comes back{' '}
            {dayLabel(next, now)}.
          </p>
        ) : (
          <ul className="mt-2 border-t-2 border-foreground">
            {due.map((l) => (
              <li key={l.id} className="border-b border-border">
                <button
                  type="button"
                  aria-current={l.id === run.line.id ? 'true' : undefined}
                  onClick={() => open(l)}
                  className={cn(
                    'min-h-11 w-full px-2 py-2 text-left transition-colors hover:bg-muted',
                    l.id === run.line.id && 'bg-primary-600/10 font-semibold'
                  )}
                >
                  {fullName(l)}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </LineDrill>
  );
}
