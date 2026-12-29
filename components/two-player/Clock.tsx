'use client';

import React, { useEffect, useState } from 'react';
import type { Color } from 'chess.js';
import { formatClock, timeLeft, turnOf, type FriendGame } from '@/lib/two-player/game';
import { cn } from '@/lib/utils';

const LOW_MS = 20_000;

/** One player's time. It redraws itself, so the board doesn't have to. */
export function Clock({ game, color }: { game: FriendGame; color: Color }) {
  const running = game.since !== null && turnOf(game) === color;
  const [now, setNow] = useState(0);

  useEffect(() => {
    if (!running) return;
    const tick = () => setNow(performance.now());
    tick();
    const timer = setInterval(tick, 100);
    return () => clearInterval(timer);
  }, [running, game]);

  // `now` is from before this turn until the first tick; time can't run backwards.
  const left = timeLeft(game, color, now);
  const low = left < LOW_MS;
  return (
    <div
      role="timer"
      aria-label={`${game.setup.names[color]}’s clock`}
      data-running={running}
      className={cn(
        'min-w-[5.5rem] rounded-md border-2 px-2.5 py-1 text-center font-mono text-2xl font-semibold tabular-nums leading-tight',
        running && low && 'border-red-600 bg-red-600 text-white',
        running && !low && 'border-signal bg-signal text-ink',
        !running && 'border-border bg-card',
        !running && low && 'text-red-600 dark:text-red-400'
      )}
    >
      {formatClock(left)}
    </div>
  );
}
