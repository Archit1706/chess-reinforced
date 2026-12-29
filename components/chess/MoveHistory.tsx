'use client';

import React, { useRef, useEffect } from 'react';
import { useGameStore } from '@/store/game-store';
import { indexForPly, viewedPly } from '@/lib/history-nav';
import { cn } from '@/lib/utils';

interface MoveHistoryProps {
  className?: string;
  maxHeight?: string;
}

/** The moves of the game in the store (the play page). */
export function MoveHistory(props: MoveHistoryProps) {
  const { history, historyIndex, goToMove } = useGameStore();
  return (
    <MoveList
      {...props}
      moves={history}
      ply={viewedPly(historyIndex, history.length)}
      onPly={(ply) => goToMove(indexForPly(ply, history.length))}
    />
  );
}

interface MoveListProps extends MoveHistoryProps {
  moves: { san: string }[];
  /** Number of moves played in the position on the board. */
  ply: number;
  onPly: (ply: number) => void;
}

/** Moves in algebraic notation. Click one to see the position after it. */
export function MoveList({ moves: history, ply, onPly, className, maxHeight }: MoveListProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to the latest move
  useEffect(() => {
    if (containerRef.current && ply === history.length) {
      containerRef.current.scrollTop = containerRef.current.scrollHeight;
    }
  }, [history.length, ply]);

  // Group moves into pairs (white + black)
  const movePairs = [];
  for (let i = 0; i < history.length; i += 2) {
    movePairs.push({
      moveNumber: Math.floor(i / 2) + 1,
      white: history[i],
      black: history[i + 1],
      whiteIndex: i,
      blackIndex: i + 1,
    });
  }

  // Calculate the actual history position for comparison
  const currentIndex = ply - 1;

  if (history.length === 0) {
    return (
      <div className={cn('flex items-center justify-center p-4 text-sm text-muted-foreground', className)}>
        Your moves will be written down here.
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className={cn(
        'overflow-y-auto font-mono text-sm',
        className
      )}
      style={{ maxHeight }}
    >
      <table className="w-full">
        <tbody>
          {movePairs.map((pair) => (
            <tr key={pair.moveNumber} className="border-b border-border/70">
              {/* Move number */}
              <td className="w-12 pr-2 text-right text-muted-foreground">
                {pair.moveNumber}.
              </td>

              {/* White's move */}
              <td className="w-1/2 p-0.5">
                <button
                  onClick={() => onPly(pair.whiteIndex + 1)}
                  className={cn(
                    'w-full text-left rounded px-2 py-1 transition-colors',
                    currentIndex === pair.whiteIndex
                      ? 'bg-signal font-semibold text-ink'
                      : 'hover:bg-muted'
                  )}
                >
                  {pair.white?.san}
                </button>
              </td>

              {/* Black's move */}
              <td className="w-1/2 p-0.5">
                {pair.black && (
                  <button
                    onClick={() => onPly(pair.blackIndex + 1)}
                    className={cn(
                      'w-full text-left rounded px-2 py-1 transition-colors',
                      currentIndex === pair.blackIndex
                        ? 'bg-signal font-semibold text-ink'
                        : 'hover:bg-muted'
                    )}
                  >
                    {pair.black.san}
                  </button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
