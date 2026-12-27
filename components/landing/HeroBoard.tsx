'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { ArrowRight, RotateCcw } from 'lucide-react';
import { useContainerWidth } from '@/hooks/useContainerWidth';
import { boardTheme } from '@/lib/board-theme';
import { HERO_FEN, HERO_SOLUTION, heroMovesFrom, tryHeroMove } from '@/lib/hero-puzzle';

// Loaded after first paint: the page is readable before the board code arrives.
const Chessboard = dynamic(() => import('react-chessboard').then((m) => m.Chessboard), {
  ssr: false,
});

const PROMPT = 'White to move. Mate in one.';
const HIGHLIGHT = 'rgba(255, 201, 60, 0.8)';

export function HeroBoard({ onSolved }: { onSolved?: (solved: boolean) => void }) {
  const [ref, width] = useContainerWidth<HTMLDivElement>();
  const [fen, setFen] = useState(HERO_FEN);
  const [selected, setSelected] = useState<string | null>(null);
  const [wrong, setWrong] = useState<string | null>(null);
  const [message, setMessage] = useState(PROMPT);
  const [solved, setSolved] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  const play = (from: string, to: string): boolean => {
    if (solved) return false;
    const result = tryHeroMove(from, to);
    setSelected(null);
    if (result.kind === 'illegal') return false;
    if (result.kind === 'wrong') {
      setMessage(`${result.san} is legal, but Black gets away. Look down the d-file.`);
      setWrong(result.to);
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setWrong(null), 900);
      return false;
    }
    setFen(result.fen);
    setSolved(true);
    setMessage(`${result.san}. That’s how Morphy finished it at the Paris Opera in 1858.`);
    onSolved?.(true);
    return true;
  };

  const reset = () => {
    setFen(HERO_FEN);
    setSolved(false);
    setMessage(PROMPT);
    onSolved?.(false);
  };

  const onSquareClick = (square: string) => {
    if (solved) return;
    if (selected && selected !== square && heroMovesFrom(selected).includes(square)) {
      play(selected, square);
      return;
    }
    setSelected(selected !== square && heroMovesFrom(square).length > 0 ? square : null);
  };

  const squareStyles = useMemo(() => {
    const styles: Record<string, React.CSSProperties> = {};
    if (solved) {
      styles[HERO_SOLUTION.from] = { background: HIGHLIGHT };
      styles[HERO_SOLUTION.to] = { background: HIGHLIGHT };
      return styles;
    }
    if (selected) {
      styles[selected] = { background: HIGHLIGHT };
      for (const to of heroMovesFrom(selected)) {
        styles[to] = {
          background: 'radial-gradient(circle, rgba(16,22,58,0.38) 24%, transparent 25%)',
        };
      }
    }
    if (wrong) styles[wrong] = { background: 'rgba(220, 38, 38, 0.65)' };
    return styles;
  }, [selected, solved, wrong]);

  return (
    <div className="relative w-full">
      {/* The board's own squares, carried on across the page at the same size. */}
      <div aria-hidden className="hero-ranks" />

      <div
        ref={ref}
        className="board-placeholder relative aspect-square w-full shadow-[0_24px_60px_-20px_rgba(8,12,40,0.7)]"
      >
        {width > 0 && (
          <Chessboard
            id="hero"
            position={fen}
            boardWidth={width}
            onPieceDrop={play}
            onSquareClick={onSquareClick}
            isDraggablePiece={({ piece }) => !solved && piece.startsWith('w')}
            customSquareStyles={squareStyles}
            animationDuration={260}
            {...boardTheme}
          />
        )}
      </div>

      <div className="relative mt-4 flex min-h-[4.5rem] flex-wrap items-start justify-between gap-x-6 gap-y-2 text-white">
        <p aria-live="polite" className="max-w-sm flex-1 basis-56 text-base font-medium leading-snug">
          {message}
        </p>
        {solved ? (
          <div className="flex items-center gap-5 text-sm font-semibold">
            <Link
              href="/study/opera-game"
              className="inline-flex items-center gap-1.5 underline decoration-signal decoration-2 underline-offset-4 hover:decoration-4"
            >
              Replay the game
              <ArrowRight className="h-4 w-4" />
            </Link>
            <button type="button" onClick={reset} className="inline-flex items-center gap-1.5 hover:underline">
              <RotateCcw className="h-4 w-4" />
              Reset
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => play(HERO_SOLUTION.from, HERO_SOLUTION.to)}
            className="text-sm font-semibold underline decoration-white/40 decoration-2 underline-offset-4 hover:decoration-signal"
          >
            Show me the move
          </button>
        )}
      </div>
    </div>
  );
}
