'use client';

import React from 'react';
import { ChevronLeft, ChevronRight, SkipBack, SkipForward } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useGameStore } from '@/store/game-store';
import { LIVE_INDEX, START_INDEX, viewedPly } from '@/lib/history-nav';
import { cn } from '@/lib/utils';

/** Steps through the moves of the current game. */
export function GameControls({ className }: { className?: string }) {
  const { history, historyIndex, goToMove, stepBack, stepForward } = useGameStore();
  const atStart = viewedPly(historyIndex, history.length) === 0;
  const live = historyIndex === LIVE_INDEX;

  const buttons = [
    { label: 'Go to start', Icon: SkipBack, onClick: () => goToMove(START_INDEX), disabled: atStart },
    { label: 'Previous move', Icon: ChevronLeft, onClick: stepBack, disabled: atStart },
    { label: 'Next move', Icon: ChevronRight, onClick: stepForward, disabled: live },
    { label: 'Go to end', Icon: SkipForward, onClick: () => goToMove(LIVE_INDEX), disabled: live },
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
