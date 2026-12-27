'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import {
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useTransform,
} from 'framer-motion';

// The real curriculum: module titles per level, from prisma/content/lessons.ts.
const levels = [
  {
    name: 'Beginner',
    line: 'Learn how the game works.',
    modules: [
      'Piece Movement',
      'Basic Tactics',
      'Checkmate Patterns',
      'Rules & Special Moves',
      'Reading Chess Notation',
    ],
  },
  {
    name: 'Intermediate',
    line: 'Turn rules into plans.',
    modules: [
      'Opening Principles',
      'Endgame Basics',
      'Middlegame Strategy',
      'Advanced Tactics',
      'Strategic Thinking',
    ],
  },
  {
    name: 'Advanced',
    line: 'Play like you mean it.',
    modules: ['Popular Openings', 'Attacking the King', 'Advanced Endgames'],
  },
];

// A pawn starts on the second rank and promotes on the eighth.
const RANKS = [2, 3, 4, 5, 6, 7, 8];

/** A pawn walks the board as you scroll and promotes at the far end. */
export function PromotionPath() {
  const track = useRef<HTMLDivElement>(null);
  // Applied after mount: the server can't know the preference, and markup must match.
  const reduceMotion = useReducedMotion();
  const [still, setStill] = useState(false);
  useEffect(() => setStill(Boolean(reduceMotion)), [reduceMotion]);
  const [queen, setQueen] = useState(false);
  const { scrollYProgress } = useScroll({ target: track, offset: ['start 0.95', 'start 0.35'] });
  // Snap to whole squares: pawns don't glide.
  const step = useTransform(scrollYProgress, (v) => Math.min(6, Math.floor(v * 7)));
  const left = useTransform(step, (s) => `${(s / 7) * 100}%`);
  useMotionValueEvent(step, 'change', (s) => setQueen(s >= 6));

  const promoted = still || queen;

  return (
    <div>
      <div ref={track} aria-hidden className="relative grid grid-cols-7">
        {RANKS.map((rank, i) => (
          <div
            key={rank}
            className={`relative aspect-square max-h-36 w-full ${i % 2 ? 'bg-board-light dark:bg-[#c5cff0]' : 'bg-board-dark'}`}
          >
            <span className="absolute left-1.5 top-1 text-xs font-semibold text-ink/60 sm:left-2.5 sm:top-2 sm:text-sm">
              {rank}
            </span>
          </div>
        ))}
        <motion.div
          className="absolute inset-y-0 flex w-[14.2857%] items-center justify-center transition-[left] duration-200 ease-out"
          style={{ left: still ? '85.714%' : left }}
        >
          <span className={`absolute inset-0 transition-colors ${promoted ? 'bg-signal' : ''}`} />
          <span className="relative select-none text-[clamp(2rem,8vw,6rem)] leading-none text-ink">
            {promoted ? '♛\uFE0E' : '♟\uFE0E'}
          </span>
        </motion.div>
      </div>

      <div className="mt-10 grid gap-10 md:grid-cols-3 md:gap-8">
        {levels.map((level) => (
          <Link key={level.name} href="/lessons" className="group block focus-visible:outline-none">
            <h3 className="font-display text-2xl font-bold tracking-[-0.03em] decoration-signal decoration-4 underline-offset-8 group-hover:underline group-focus-visible:underline">
              {level.name}
            </h3>
            <p className="mt-1 text-muted-foreground">{level.line}</p>
            <ul className="mt-4 border-t border-border">
              {level.modules.map((title) => (
                <li key={title} className="border-b border-border py-2.5 font-medium">
                  {title}
                </li>
              ))}
            </ul>
          </Link>
        ))}
      </div>
    </div>
  );
}
