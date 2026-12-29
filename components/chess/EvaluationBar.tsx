'use client';

import React from 'react';
import { cn } from '@/lib/utils';
import { evalToPercentage, formatEvaluation } from '@/lib/chess';

interface EvaluationBarProps {
  evaluation: number | null; // Centipawns; null before the first analysis
  mate?: number; // Mate in N moves
  orientation?: 'vertical' | 'horizontal';
  /** Put White's end at the top, to match a flipped board. */
  flipped?: boolean;
  className?: string;
}

/**
 * Visual evaluation bar showing the current position's assessment
 * Positive values favor white, negative favor black
 */
export function EvaluationBar({
  evaluation,
  mate,
  orientation = 'vertical',
  flipped = false,
  className,
}: EvaluationBarProps) {
  // Calculate the percentage for the white portion
  const whitePercentage = evalToPercentage(evaluation ?? 0, mate);
  const evalText = evaluation === null ? '' : formatEvaluation(evaluation, mate);

  if (orientation === 'horizontal') {
    return (
      <div className={cn('w-full', className)}>
        <div className="flex items-center gap-2">
          <div className="relative h-4 flex-1 overflow-hidden rounded-full bg-gray-800">
            <div
              className="absolute inset-y-0 left-0 bg-white transition-all duration-300"
              style={{ width: `${whitePercentage}%` }}
            />
          </div>
          <span className="w-12 text-right text-sm font-mono">{evalText}</span>
        </div>
      </div>
    );
  }

  // Vertical orientation: the number sits inside the bar, at the leading side's end.
  return (
    <div className={cn('relative w-7 overflow-hidden bg-ink dark:ring-1 dark:ring-border', className)}>
      <div
        className={cn('absolute inset-x-0 bg-white transition-all duration-500', flipped ? 'top-0' : 'bottom-0')}
        style={{ height: `${whitePercentage}%` }}
      />
      <span
        className={cn(
          'absolute inset-x-0 text-center font-mono text-[10px] font-semibold',
          whitePercentage >= 50 ? 'text-ink' : 'text-white',
          whitePercentage >= 50 !== flipped ? 'bottom-1' : 'top-1'
        )}
      >
        {evalText}
      </span>
    </div>
  );
}
