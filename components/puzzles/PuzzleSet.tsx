'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { PuzzleBoard } from '@/components/chess';
import { Button } from '@/components/ui/button';
import { recordPuzzleAttempt } from '@/lib/puzzles/client';
import { useUserStore } from '@/store/user-store';
import type { NormalizedPuzzle } from '@/lib/puzzles/types';

/** A fixed run of puzzles, easiest first. Attempts count like any other puzzle. */
export function PuzzleSet({ name, puzzles }: { name: string; puzzles: NormalizedPuzzle[] }) {
  const { recordPuzzleSolved, startSession } = useUserStore();
  const [index, setIndex] = useState(0);
  const [solved, setSolved] = useState(0);
  const startedAt = useRef(0);
  const puzzle = puzzles[index];

  useEffect(() => startSession(), [startSession]);
  useEffect(() => {
    startedAt.current = Date.now();
  }, [index]);

  const log = useCallback(
    (ok: boolean) => {
      recordPuzzleSolved(ok);
      if (ok) setSolved((n) => n + 1);
      const timeSpent = Math.round((Date.now() - startedAt.current) / 1000);
      void recordPuzzleAttempt({ puzzleId: puzzle.id, solved: ok, timeSpent });
    },
    [puzzle, recordPuzzleSolved]
  );

  if (!puzzle) {
    return (
      <div className="relative flex min-h-[24rem] items-center overflow-hidden rounded-md bg-flood px-6 py-12 text-white sm:px-12">
        <div aria-hidden className="poster-squares" />
        <div className="relative">
          <h2 className="text-4xl font-extrabold leading-[1.05] sm:text-6xl">Set finished.</h2>
          <p className="mb-8 mt-4 max-w-md text-lg text-white/90">
            You solved {solved} of {puzzles.length}. Any you missed will come back in Review.
          </p>
          <div className="flex flex-wrap gap-3">
            <Button
              size="lg"
              className="bg-signal text-ink hover:bg-white"
              onClick={() => {
                setSolved(0);
                setIndex(0);
              }}
            >
              Go again
            </Button>
            <Button asChild size="lg" variant="outline" className="border-2 border-white bg-flood text-white hover:bg-white hover:text-ink">
              <Link href="/puzzles">Puzzles at your level</Link>
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <PuzzleBoard
      key={puzzle.id}
      label={name}
      readout={`${index + 1}/${puzzles.length}`}
      fen={puzzle.fen}
      moves={puzzle.moves}
      rating={puzzle.rating}
      onSolved={() => log(true)}
      onFailed={() => log(false)}
      onSkip={() => setIndex((i) => i + 1)}
    />
  );
}
