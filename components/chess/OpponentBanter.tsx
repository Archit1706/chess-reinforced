'use client';

import React, { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { useGameStore } from '@/store/game-store';
import { useUIStore } from '@/store/ui-store';
import { findOpponent } from '@/lib/opponents/cast';
import {
  banterLine,
  materialBalance,
  deriveBanterEvent,
  initialBanterMemory,
  type BanterLine,
} from '@/lib/banter';

/**
 * The computer's in-game personality: a dismissible speech bubble beside its name that
 * reacts to notable moments (blunders, captures, checks, castling, take-backs,
 * material swings, game start/end) with a taunt, praise or a coaching nudge.
 *
 * Reads game/UI state directly so the play page only has to drop it in. Renders
 * nothing unless it's a vs-computer game, banter is enabled, and there's a line
 * to show. All detection is material/event based — no engine calls — so it's
 * fast, reliable and never blocks play.
 */
export function OpponentBanter() {
  const { history, fen, isGameOver, isCheckmate, turn, playerColor, mode, opponent } = useGameStore();
  const opponentBanter = useUIStore((s) => s.opponentBanter);

  const [line, setLine] = useState<BanterLine | null>(null);

  const memory = useRef(initialBanterMemory());
  const lastText = useRef('');

  useEffect(() => {
    if (!opponentBanter || mode !== 'vsComputer') return;

    const len = history.length;
    const balance = materialBalance(fen);
    const playerBal = playerColor === 'w' ? balance : -balance;
    const last = len > 0 ? history[len - 1] : null;

    const { event, memory: nextMemory } = deriveBanterEvent(
      {
        len,
        playerBal,
        isGameOver,
        isCheckmate,
        turnIsPlayer: turn === playerColor,
        playerColor,
        last: last ? { color: last.color, san: last.san, captured: last.captured ?? null } : null,
      },
      memory.current
    );
    memory.current = nextMemory;

    if (event) {
      const { voice } = findOpponent(opponent);
      let l = banterLine(event, Math.random(), voice);
      if (l.text && l.text === lastText.current) l = banterLine(event, Math.random(), voice);
      if (l.text) {
        lastText.current = l.text;
        setLine(l);
      }
    }
  }, [history, fen, isGameOver, isCheckmate, turn, playerColor, mode, opponent, opponentBanter]);

  if (!opponentBanter || mode !== 'vsComputer' || !line) return null;

  return (
    <div
      className="relative flex min-w-0 items-center gap-1 rounded-md bg-signal py-1.5 pl-3 pr-1 text-ink"
      aria-live="polite"
    >
      <span
        aria-hidden
        className="absolute -left-1.5 top-1/2 h-3 w-3 -translate-y-1/2 rotate-45 bg-signal"
      />
      <p className="relative line-clamp-2 text-xs font-medium leading-snug sm:text-sm sm:leading-snug">
        {line.text}
      </p>
      <button
        type="button"
        onClick={() => setLine(null)}
        aria-label="Dismiss opponent message"
        className="relative shrink-0 rounded p-1 text-ink/60 hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink"
      >
        <X className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}
