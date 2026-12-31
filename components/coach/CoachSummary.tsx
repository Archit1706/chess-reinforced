'use client';

import React, { useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import type { Color } from 'chess.js';
import { cn } from '@/lib/utils';
import type { Facts } from '@/lib/coach/facts';
import { explain, type Voice } from '@/lib/coach/speak';
import { summarize, type GameSummary } from '@/lib/coach/summary';
import { THEMES } from '@/lib/coach/themes';
import type { GameAnalysis } from '@/types/chess';

const moveNumber = (f: Facts) => `${Math.ceil(f.ply / 2)}${f.move.color === 'w' ? '.' : '...'}${f.move.san}`;

export function PracticeLinks({ links }: { links: { label: string; href: string }[] }) {
  return (
    <ul className="flex flex-wrap gap-x-4 gap-y-1">
      {links.map((l) => (
        <li key={l.href}>
          {/* A new tab, so the finished review isn't lost. */}
          <a href={l.href} target="_blank" rel="noopener" className="inline-flex min-h-[32px] items-center gap-1 text-sm font-medium text-primary-700 underline underline-offset-4">
            {l.label}
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
            <span className="sr-only">(opens in a new tab)</span>
          </a>
        </li>
      ))}
    </ul>
  );
}

function verdict({ accuracy, blunders }: GameSummary, kind: boolean): string {
  if (accuracy >= 90 && blunders === 0) return 'A very clean game';
  if (accuracy >= 80 && blunders <= 1) return 'A solid game';
  if (accuracy >= 65) return 'Good moves and slips, mixed';
  return kind ? 'A tough game, with plenty to learn from' : 'A game with many slips';
}

const PHASE = { opening: 'the opening', middlegame: 'the middlegame', endgame: 'the endgame' } as const;

/** The coach's view of the whole game. */
export function CoachSummary({
  facts,
  analysis,
  voice,
  onJump,
}: {
  facts: Facts[];
  analysis: GameAnalysis;
  voice: Voice;
  onJump: (ply: number) => void;
}) {
  const [picked, setPicked] = useState<Color>('w');
  const color = voice.you ?? picked;
  const summary = React.useMemo(() => summarize(facts, analysis, color, voice.style.from), [facts, analysis, color, voice.style.from]);
  const { turning, habits, finds, weakest, streak } = summary;
  const experienced = voice.level === 'club' || voice.level === 'advanced';

  return (
    <div className="space-y-4">
      {voice.you === null && (
        <div role="group" aria-label="Whose game" className="flex gap-1">
          {(['w', 'b'] as const).map((c) => (
            <button
              key={c}
              type="button"
              aria-pressed={color === c}
              onClick={() => setPicked(c)}
              className={cn('min-h-[36px] rounded-sm border px-4 text-sm', color === c ? 'border-flood bg-flood font-semibold text-white' : 'border-border hover:bg-muted')}
            >
              {c === 'w' ? 'White' : 'Black'}
            </button>
          ))}
        </div>
      )}

      <div>
        <p className="font-display text-xl font-extrabold leading-tight">{verdict(summary, voice.style.tone === 'encouraging')}</p>
        <p className="mt-1 text-sm text-muted-foreground">
          {summary.accuracy}% accuracy over {summary.moves} {summary.moves === 1 ? 'move' : 'moves'}.
          {streak >= 4 && ` Best stretch: ${streak} moves in a row without a slip.`}
          {weakest && ` Most of the trouble came in ${PHASE[weakest]}.`}
        </p>
      </div>

      {turning && (
        <div className="border-l-4 border-signal pl-3">
          <p className="text-sm font-semibold">Where the game turned</p>
          <p className="text-sm text-muted-foreground">
            <span className="font-mono">{moveNumber(turning)}</span>
            {voice.you !== null && turning.move.color !== voice.you ? ', played by your opponent' : ''}. {explain(turning, voice).title}.
          </p>
          <button type="button" onClick={() => onJump(turning.ply)} className="min-h-[36px] text-sm font-medium underline underline-offset-4">
            Go to that move
          </button>
        </div>
      )}

      {habits.length > 0 && (
        <div>
          <p className="text-sm font-semibold">{habits.length === 1 ? 'One thing to work on' : 'What to work on'}</p>
          <ol className="mt-1 divide-y divide-border">
            {habits.map(({ theme, plies }) => (
              <li key={theme} className="space-y-1 py-2.5">
                <p className="text-sm font-medium">
                  {THEMES[theme].label.charAt(0).toUpperCase() + THEMES[theme].label.slice(1)}
                  <span className="font-normal text-muted-foreground"> · {plies.length === 1 ? 'once' : `${plies.length} times`}</span>
                </p>
                <p className="text-sm text-muted-foreground">{experienced ? THEMES[theme].deeper : THEMES[theme].tip}</p>
                <div className="flex flex-wrap gap-1">
                  {plies.slice(0, 6).map((ply) => (
                    <button
                      key={ply}
                      type="button"
                      onClick={() => onJump(ply)}
                      aria-label={`Go to ${moveNumber(facts[ply - 1])}`}
                      className="min-h-[32px] rounded-sm border border-border px-2 font-mono text-xs hover:bg-muted"
                    >
                      {moveNumber(facts[ply - 1])}
                    </button>
                  ))}
                </div>
                <PracticeLinks links={THEMES[theme].links} />
              </li>
            ))}
          </ol>
        </div>
      )}

      {finds.length > 0 && (
        <div>
          <p className="text-sm font-semibold">Good finds</p>
          <ul>
            {finds.map((f) => (
              <li key={f.ply}>
                <button type="button" onClick={() => onJump(f.ply)} className="min-h-[36px] text-left text-sm hover:underline">
                  <span className="font-mono font-medium">{moveNumber(f)}</span>{' '}
                  <span className="text-muted-foreground">{explain(f, voice).why[0]}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      {habits.length === 0 && <p className="text-sm">Nothing big to fix here. Step through the moves to see what worked.</p>}
    </div>
  );
}
