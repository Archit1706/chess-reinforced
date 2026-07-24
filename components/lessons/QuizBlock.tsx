'use client';

import React, { useState } from 'react';
import { cn } from '@/lib/utils';
import { Check, X, HelpCircle } from 'lucide-react';

export interface QuizConfig {
  question: string;
  /** Answer choices, in display order. */
  options: string[];
  /** 0-based index of the correct option. */
  answer: number;
  /** Optional explanation shown after answering. */
  explain?: string;
}

/**
 * A tiny end-of-section "check for understanding" multiple-choice widget.
 * Reveals the correct answer and an explanation once the reader picks — a
 * low-stakes reinforcement, not a graded test. Client-only (holds selection
 * state); rendered by the Markdown renderer from a ```quiz fenced block.
 */
export function QuizBlock({ question, options, answer, explain }: QuizConfig) {
  const [selected, setSelected] = useState<number | null>(null);
  const answered = selected !== null;
  const correct = answered && selected === answer;

  return (
    <div className="not-prose my-4 rounded-lg border bg-muted/30 p-4">
      <div className="flex items-start gap-2">
        <HelpCircle className="mt-0.5 h-4 w-4 shrink-0 text-primary-600" />
        <p className="font-medium text-foreground">{question}</p>
      </div>

      <div className="mt-3 space-y-2">
        {options.map((opt, i) => {
          const isSelected = selected === i;
          const isAnswer = i === answer;
          // After answering: highlight the right option green, a wrong pick red,
          // and dim the rest.
          const cls = !answered
            ? 'hover:bg-muted'
            : isAnswer
              ? 'border-green-500/50 bg-green-500/10 text-green-700 dark:text-green-400'
              : isSelected
                ? 'border-red-500/50 bg-red-500/10 text-red-700 dark:text-red-400'
                : 'opacity-60';
          return (
            <button
              key={i}
              type="button"
              disabled={answered}
              onClick={() => setSelected(i)}
              className={cn(
                'flex w-full items-center gap-2 rounded-md border px-3 py-2 text-left text-sm transition-colors',
                cls
              )}
            >
              {answered && isAnswer && <Check className="h-4 w-4 shrink-0" />}
              {answered && isSelected && !isAnswer && <X className="h-4 w-4 shrink-0" />}
              <span>{opt}</span>
            </button>
          );
        })}
      </div>

      <div aria-live="polite">
        {answered && (
          <p
            className={cn(
              'mt-3 text-sm',
              correct ? 'text-green-600 dark:text-green-500' : 'text-foreground'
            )}
          >
            <span className="font-medium">{correct ? 'Correct! ' : 'Not quite. '}</span>
            {explain}
          </p>
        )}
      </div>
    </div>
  );
}
