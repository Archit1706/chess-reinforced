'use client';

import React from 'react';
import { ChevronLeft, ChevronRight, Play } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import type { Facts } from '@/lib/coach/facts';
import type { Explanation, Voice } from '@/lib/coach/speak';
import { THEMES } from '@/lib/coach/themes';
import { getMoveClassificationColor } from '@/lib/chess';
import { PracticeLinks } from './CoachSummary';

export interface Demo {
  kind: 'played' | 'better';
  at: number;
}

const BAR: Record<Explanation['tone'], string> = {
  bad: 'border-red-600',
  missed: 'border-yellow-500',
  good: 'border-green-600',
  neutral: 'border-border',
};

/** What the coach says about one move, with the lines it can play out on the board. */
export function CoachNote({
  facts,
  note,
  voice,
  label,
  hidden,
  found,
  playing,
  onDemo,
}: {
  facts: Facts;
  note: Explanation;
  voice: Voice;
  /** "Blunder", or nothing when the grade would contradict the note. */
  label?: string;
  /** The better move is still to be found. */
  hidden: boolean;
  /** What the player's own try deserves. */
  found?: string;
  playing: boolean;
  onDemo: (kind: Demo['kind']) => void;
}) {
  const { move, analyzed } = facts;
  const who = voice.you === null ? (move.color === 'w' ? 'White' : 'Black') : move.color === voice.you ? 'You' : 'Your opponent';
  const links = note.theme && move.color === (voice.you ?? move.color) ? THEMES[note.theme].links : [];

  return (
    <div className={cn('space-y-3 border-l-4 pl-3', BAR[note.tone])}>
      <div aria-live="polite">
        <p className="text-sm text-muted-foreground">
          {who} played <span className="font-mono font-semibold text-foreground">{move.san}</span>
          {label && (
            <span className="ml-2 inline-flex items-center gap-1.5">
              <span aria-hidden className="h-2 w-2 rounded-full" style={{ backgroundColor: getMoveClassificationColor(analyzed.classification) }} />
              {label}
            </span>
          )}
        </p>
        <p className="mt-0.5 font-display text-xl font-extrabold leading-tight">{note.title}</p>
        {note.why.length > 0 && <p className="mt-1.5 text-sm leading-relaxed">{note.why.join(' ')}</p>}
        {note.line && <p className="mt-1 font-mono text-xs text-muted-foreground">{note.line}</p>}
      </div>

      {!hidden &&
        note.better.length > 0 && (
          <div>
            {found && <p className="mb-1 text-sm font-semibold text-green-700 dark:text-green-400">{found}</p>}
            <p className="text-sm leading-relaxed">
              <span className="font-semibold">{note.better[0]}</span> {note.better.slice(1).join(' ')}
            </p>
            {note.betterLine && <p className="mt-1 font-mono text-xs text-muted-foreground">{note.betterLine}</p>}
          </div>
        )}

      {!playing &&
        note.tone !== 'neutral' &&
        !hidden && (
          <div className="flex flex-wrap gap-2">
            {facts.harm && facts.playedLine.length > 1 && (
              <Button variant="outline" size="sm" className="h-10" onClick={() => onDemo('played')}>
                <Play className="mr-1.5 h-3.5 w-3.5" />
                Show what goes wrong
              </Button>
            )}
            {!facts.isBest && facts.bestLine.length > 0 && (
              <Button variant="outline" size="sm" className="h-10" onClick={() => onDemo('better')}>
                <Play className="mr-1.5 h-3.5 w-3.5" />
                Play the better line
              </Button>
            )}
          </div>
        )}

      {!hidden && note.terms.length > 0 && (
        <dl className="space-y-0.5 text-xs text-muted-foreground">
          {note.terms.map((t) => (
            <div key={t.term}>
              <dt className="inline font-semibold text-foreground">{t.term.charAt(0).toUpperCase() + t.term.slice(1)}: </dt>
              <dd className="inline">{t.meaning}</dd>
            </div>
          ))}
        </dl>
      )}

      {!hidden && note.tip && links.length > 0 && (
        <div className="space-y-1">
          <p className="text-sm text-muted-foreground">
            <span className="font-semibold text-foreground">Next time: </span>
            {note.tip}{note.comfort && ` ${note.comfort}`}
          </p>
          <PracticeLinks links={links} />
        </div>
      )}
    </div>
  );
}

const iconButton = 'grid h-10 w-10 shrink-0 place-items-center disabled:opacity-40';

/** Steps through a line under the board. */
export function LineControls({
  demo,
  length,
  move,
  onStep,
  onClose,
}: {
  demo: Demo;
  length: number;
  /** The line's last move on the board, in the player's notation. */
  move?: string;
  onStep: (by: 1 | -1) => void;
  onClose: () => void;
}) {
  return (
    <div className="flex items-center gap-1 rounded-md bg-signal px-1 py-1 text-ink">
      <button type="button" aria-label="Back one move in the line" disabled={demo.at <= 0} onClick={() => onStep(-1)} className={iconButton}>
        <ChevronLeft className="h-5 w-5" />
      </button>
      <span className="min-w-0 flex-1 text-sm font-medium leading-tight" aria-live="polite">
        {demo.at === 0 ? 'Before the move' : move}
      </span>
      <button type="button" aria-label="Forward one move in the line" disabled={demo.at >= length} onClick={() => onStep(1)} className={iconButton}>
        <ChevronRight className="h-5 w-5" />
      </button>
      <button type="button" onClick={onClose} className="h-10 shrink-0 px-2 text-sm font-semibold underline underline-offset-4">
        Back to the game
      </button>
    </div>
  );
}

/** Asks for the better move, under the board it is played on. */
export function GuessPrompt({ message, onReveal }: { message?: string; onReveal: () => void }) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-md bg-signal px-3 py-1 text-ink">
      <p className="text-sm font-medium leading-tight" aria-live="polite">
        {message ?? 'Can you find a better move? Play it here.'}
      </p>
      <button type="button" onClick={onReveal} className="h-10 shrink-0 text-sm font-semibold underline underline-offset-4">
        Show me
      </button>
    </div>
  );
}
