'use client';

import React from 'react';
import { ChevronLeft, ChevronRight, SkipBack, SkipForward } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useGameStore } from '@/store/game-store';
import { indexForPly, viewedPly } from '@/lib/history-nav';
import { cn } from '@/lib/utils';

/** Steps through the moves of the game in the store (the play page). */
export function GameControls({ className }: { className?: string }) {
  const { history, historyIndex, goToMove } = useGameStore();
  return (
    <MoveStepper
      className={className}
      ply={viewedPly(historyIndex, history.length)}
      total={history.length}
      onPly={(ply) => goToMove(indexForPly(ply, history.length))}
    />
  );
}

interface MoveStepperProps {
  /** Number of moves played in the position on the board. */
  ply: number;
  total: number;
  onPly: (ply: number) => void;
  className?: string;
}

export function MoveStepper({ ply, total, onPly, className }: MoveStepperProps) {
  const atStart = ply === 0;
  const live = ply === total;

  const buttons = [
    { label: 'Go to start', Icon: SkipBack, onClick: () => onPly(0), disabled: atStart },
    { label: 'Previous move', Icon: ChevronLeft, onClick: () => onPly(ply - 1), disabled: atStart },
    { label: 'Next move', Icon: ChevronRight, onClick: () => onPly(ply + 1), disabled: live },
    { label: 'Go to end', Icon: SkipForward, onClick: () => onPly(total), disabled: live },
  ];

  return (
    <div className={cn('grid grid-cols-4 divide-x divide-border', className)}>
      {buttons.map(({ label, Icon, onClick, disabled }) => (
        <Button
          key={label}
          variant="ghost"
          aria-label={label}
          title={label}
          onClick={onClick}
          disabled={disabled}
          className="h-11 rounded-none"
        >
          <Icon className="h-4 w-4" />
        </Button>
      ))}
    </div>
  );
}
