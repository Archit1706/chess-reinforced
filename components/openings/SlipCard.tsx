'use client';

import { useMemo } from 'react';
import Link from 'next/link';
import { Chessboard } from 'react-chessboard';
import type { Arrow } from 'react-chessboard/dist/chessboard/types';
import { Button } from '@/components/ui/button';
import { useContainerWidth } from '@/hooks/useContainerWidth';
import { boardTheme } from '@/lib/board-theme';
import type { Slip } from '@/lib/openings/check-game';
import { linePath } from '@/lib/openings/types';
import type { Verdict } from '@/lib/openings/verdict';

const LINE_ARROW = 'rgb(255, 170, 0)';
const PLAYED_ARROW = 'rgb(220, 38, 38)';

/** What Stockfish thinks of the move. Nothing while it is still looking, or when it can't run. */
function opinion(played: string, verdict: Verdict | null | undefined): string | null {
  if (!verdict) return null;
  if (verdict.kind === 'fine') return `${played} is a good move too, just not the one in this line.`;
  if (verdict.kind === 'weaker') return `${played} is a little weaker, but it loses nothing.`;
  const reply = verdict.line[1] ? ` The problem is ${verdict.line[1].san}.` : '';
  if (verdict.allowsMate) return `${played} allows checkmate.${reply}`;
  return verdict.loses ? `${played} loses ${verdict.loses}.${reply}` : `${played} is a mistake.${reply}`;
}

/** One move off a line: the position, what was played and what the line plays. */
export function SlipCard({ slip, verdict, children }: { slip: Slip; verdict?: Verdict | null; children?: React.ReactNode }) {
  const [ref, width] = useContainerWidth<HTMLDivElement>();
  const { line, played, wanted, ply } = slip;
  // The board redraws its arrows whenever it gets a new list.
  const arrows = useMemo<Arrow[]>(
    () => [
      [played.from, played.to, PLAYED_ARROW],
      [wanted.from, wanted.to, LINE_ARROW],
    ],
    [played, wanted]
  );
  const said = opinion(played.san, verdict);
  return (
    <div className="grid gap-4 sm:grid-cols-[14rem_1fr] sm:gap-6">
      <div
        ref={ref}
        role="img"
        aria-label={`Position before ${played.san}`}
        className="aspect-square w-full min-w-0 max-w-[14rem]"
      >
        {width > 0 && (
          <Chessboard
            {...boardTheme}
            id={`slip-${ply}-${played.san}-${line.id}`}
            position={slip.fen}
            boardWidth={width}
            boardOrientation={line.side === 'w' ? 'white' : 'black'}
            arePiecesDraggable={false}
            areArrowsAllowed={false}
            showBoardNotation={false}
            customArrows={arrows}
          />
        )}
      </div>
      <div className="min-w-0">
        <h3 className="text-xl font-bold">
          {line.opening}, move {Math.floor(ply / 2) + 1}
        </h3>
        <p className="mt-2">
          You played <b className="font-mono text-red-600 dark:text-red-400">{played.san}</b>. The line plays{' '}
          <b className="font-mono">{wanted.san}</b>. {wanted.note}
        </p>
        {said && <p className="mt-2 text-muted-foreground">{said}</p>}
        {children}
        <Button asChild className="mt-4 h-11">
          <Link href={linePath(line.id)}>Drill this line</Link>
        </Button>
      </div>
    </div>
  );
}
