'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { recordPuzzleAttempt } from '@/lib/puzzles/client';
import type { NormalizedPuzzle } from '@/lib/puzzles/types';
import { cn } from '@/lib/utils';
import { useUserStore } from '@/store/user-store';
import { LessonBoard } from './LessonBoard';

const linkStyle =
  'font-medium text-primary-600 underline decoration-1 underline-offset-4 hover:decoration-2 dark:text-primary-300';

/** The lesson's idea in positions from real games. A miss comes back in puzzle Review. */
export function LessonPractice({ puzzles, more }: { puzzles: NormalizedPuzzle[]; more: string | null }) {
  const recordPuzzleSolved = useUserStore((s) => s.recordPuzzleSolved);
  const [index, setIndex] = useState(0);
  /** By puzzle: solved without help or not. Only the first go counts. */
  const [results, setResults] = useState<Record<string, boolean>>({});
  const startedAt = useRef(0);
  const puzzle = puzzles[index];
  const result = results[puzzle.id];
  const firstTry = Object.values(results).filter(Boolean).length;
  const finished = Object.keys(results).length === puzzles.length;

  useEffect(() => {
    startedAt.current = Date.now();
  }, [index]);

  const solved = (clean: boolean) => {
    if (result !== undefined) return;
    setResults({ ...results, [puzzle.id]: clean });
    recordPuzzleSolved(clean);
    const timeSpent = Math.round((Date.now() - startedAt.current) / 1000);
    void recordPuzzleAttempt({ puzzleId: puzzle.id, solved: clean, timeSpent });
  };

  const black = puzzle.fen.split(' ')[1] === 'b';
  return (
    <div>
      <div className="flex flex-wrap items-center justify-center gap-1.5">
        {puzzles.map((p, i) => (
          <button
            key={p.id}
            type="button"
            onClick={() => setIndex(i)}
            aria-label={`Position ${i + 1}${results[p.id] === undefined ? '' : ', done'}`}
            aria-current={i === index ? 'step' : undefined}
            className={cn(
              'flex h-10 w-10 items-center justify-center border-2 font-mono text-sm font-semibold hover:bg-muted',
              i === index ? 'border-foreground' : 'border-border',
              results[p.id] !== undefined && 'bg-green-500/15'
            )}
          >
            {results[p.id] === undefined ? i + 1 : <Check aria-hidden className="h-4 w-4" />}
          </button>
        ))}
      </div>
      <LessonBoard
        key={puzzle.id}
        interactive
        fen={puzzle.fen}
        line={puzzle.moves}
        flip={black}
        goal={`${black ? 'Black' : 'White'} to move. Find the best line.`}
        success={result === false ? 'That’s it. This one will come back in Review.' : 'Solved.'}
        onSolved={solved}
      />
      <div className="text-center" aria-live="polite">
        {finished ? (
          <p>
            All done: {firstTry} of {puzzles.length} right first time.{' '}
            {more ? (
              <Link href={more} className={linkStyle}>
                More like these
              </Link>
            ) : (
              <Link href="/puzzles" className={linkStyle}>
                Puzzles at your level
              </Link>
            )}
          </p>
        ) : (
          result !== undefined &&
          index < puzzles.length - 1 && (
            <Button onClick={() => setIndex(index + 1)}>
              Next position
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          )
        )}
      </div>
    </div>
  );
}
