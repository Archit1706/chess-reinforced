'use client';

import React, { useEffect, useState } from 'react';
import {
  motion,
  useMotionValue,
  useSpring,
  useTransform,
  useReducedMotion,
} from 'framer-motion';

/**
 * Cinematic hero backdrop: the lower hero is a giant chessboard "floor" that
 * bleeds past both viewport edges and dissolves into fog, replaying the finale
 * of Morphy's Opera Game (1858) — 16.Qb8+!! Nxb8 17.Rd8#. Rendered from
 * BLACK's perspective so the mate lands on the nearest, largest ranks, right
 * in front of the viewer. The whole scene tilts subtly toward the cursor.
 *
 * Pure CSS 3D + framer-motion (no WebGL). Honors reduced motion by freezing
 * on the checkmate position with parallax and motes disabled.
 */

interface PieceDef {
  id: string;
  glyph: string;
  white: boolean;
  /** Square per step; null = captured. */
  squares: (string | null)[];
}

const STEPS = 4;
const still = (sq: string): (string | null)[] => [sq, sq, sq, sq];

// Position after 15...Nxd7 of the Opera Game, then the two-move combination.
const PIECES: PieceDef[] = [
  // White
  { id: 'wK', glyph: '♚', white: true, squares: still('c1') },
  { id: 'wQ', glyph: '♛', white: true, squares: ['b3', 'b8', null, null] }, // 16.Qb8+!!
  { id: 'wR', glyph: '♜', white: true, squares: ['d1', 'd1', 'd1', 'd8'] }, // 17.Rd8#
  { id: 'wB', glyph: '♝', white: true, squares: still('g5') },
  { id: 'wPa', glyph: '♟', white: true, squares: still('a2') },
  { id: 'wPb', glyph: '♟', white: true, squares: still('b2') },
  { id: 'wPc', glyph: '♟', white: true, squares: still('c2') },
  { id: 'wPe', glyph: '♟', white: true, squares: still('e4') },
  { id: 'wPf', glyph: '♟', white: true, squares: still('f2') },
  { id: 'wPg', glyph: '♟', white: true, squares: still('g2') },
  { id: 'wPh', glyph: '♟', white: true, squares: still('h2') },
  // Black
  { id: 'bK', glyph: '♚', white: false, squares: still('e8') },
  { id: 'bQ', glyph: '♛', white: false, squares: still('e6') },
  { id: 'bR', glyph: '♜', white: false, squares: still('h8') },
  { id: 'bB', glyph: '♝', white: false, squares: still('f8') },
  { id: 'bN', glyph: '♞', white: false, squares: ['d7', 'd7', 'b8', 'b8'] }, // 16...Nxb8
  { id: 'bPa', glyph: '♟', white: false, squares: still('a7') },
  { id: 'bPe', glyph: '♟', white: false, squares: still('e5') },
  { id: 'bPf', glyph: '♟', white: false, squares: still('f7') },
  { id: 'bPg', glyph: '♟', white: false, squares: still('g7') },
  { id: 'bPh', glyph: '♟', white: false, squares: still('h7') },
];

const CAPTIONS = [
  'The Opera Game · Paris, 1858',
  '16. Qb8+!!',
  '16…Nxb8',
  '17. Rd8# — checkmate',
];

const STEP_HOLD = [2600, 1600, 1600, 3600];

// Where the eye should be drawn each step: the destination square of the move
// just played (gold), plus the mated king's square (red) on the final step.
const MOVE_TARGET: (string | null)[] = [null, 'b8', 'b8', 'd8'];

/**
 * 'b3' → { left, top } percentages, from BLACK's perspective: the h-file is on
 * the left and rank 8 is the nearest (bottom) rank, so the mate plays out in
 * the foreground.
 */
function squarePos(square: string): { left: string; top: string } {
  const col = 7 - (square.charCodeAt(0) - 97); // h → 0 … a → 7
  const row = parseInt(square[1], 10) - 1; // rank 1 far (top) … rank 8 near
  return { left: `${col * 12.5}%`, top: `${row * 12.5}%` };
}

const BOARD_TILT = 58; // degrees the floor tips away from the viewer

/** Deterministic dust motes drifting up through the light. */
const MOTES = Array.from({ length: 9 }, (_, i) => ({
  left: `${8 + ((i * 37) % 85)}%`,
  bottom: `${6 + ((i * 23) % 38)}%`,
  size: 2 + (i % 3),
  duration: 9 + ((i * 5) % 8),
  delay: (i * 1.3) % 6,
}));

export function HeroScene() {
  const reduceMotion = useReducedMotion();
  const [step, setStep] = useState(reduceMotion ? STEPS - 1 : 0);

  useEffect(() => {
    if (reduceMotion) return;
    const id = setTimeout(() => setStep((s) => (s + 1) % STEPS), STEP_HOLD[step]);
    return () => clearTimeout(id);
  }, [step, reduceMotion]);

  // Pointer parallax — springed motion values, no React re-renders.
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const tiltX = useSpring(useTransform(my, [-0.5, 0.5], [2.2, -2.2]), {
    stiffness: 50,
    damping: 18,
  });
  const tiltY = useSpring(useTransform(mx, [-0.5, 0.5], [-3.5, 3.5]), {
    stiffness: 50,
    damping: 18,
  });

  useEffect(() => {
    if (reduceMotion) return;
    const onMove = (e: PointerEvent) => {
      mx.set(e.clientX / window.innerWidth - 0.5);
      my.set(e.clientY / window.innerHeight - 0.5);
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, [reduceMotion, mx, my]);

  const mate = step === 3;
  const target = MOVE_TARGET[step];

  return (
    <div aria-hidden className="absolute inset-0 overflow-hidden pointer-events-none select-none">
      {/* ---- The floor ---- */}
      {/* Sized so the full near rank — where the mate lands — stays on screen. */}
      <div
        className="absolute bottom-10 left-1/2 w-[135vw] -translate-x-1/2 sm:bottom-0 sm:w-[115vw]"
        style={{ perspective: '1100px' }}
      >
        <motion.div
          style={{
            rotateX: reduceMotion ? 0 : tiltX,
            rotateY: reduceMotion ? 0 : tiltY,
            transformStyle: 'preserve-3d',
            transformOrigin: '50% 100%',
          }}
        >
          <div
            className="relative aspect-square w-full"
            style={{
              transform: `rotateX(${BOARD_TILT}deg)`,
              transformOrigin: '50% 100%',
              transformStyle: 'preserve-3d',
            }}
          >
            {/* Squares */}
            <div className="absolute inset-0 grid grid-cols-8 grid-rows-8">
              {Array.from({ length: 64 }, (_, i) => {
                const dark = (Math.floor(i / 8) + (i % 8)) % 2 === 1;
                return <div key={i} className={dark ? 'bg-[#8a6244]' : 'bg-[#d6b98f]'} />;
              })}
            </div>

            {/* Edge vignette so the floor melts into the scene at the sides */}
            <div
              className="absolute inset-0"
              style={{
                background:
                  'linear-gradient(90deg, rgba(8,18,9,0.85) 0%, transparent 13%, transparent 87%, rgba(8,18,9,0.85) 100%)',
              }}
            />

            {/* Destination-square glow — follows the move just played */}
            <motion.div
              className="absolute rounded-md"
              style={{ width: '12.5%', height: '12.5%' }}
              initial={false}
              animate={{
                ...(target ? squarePos(target) : { opacity: 0 }),
                opacity: target ? 1 : 0,
                boxShadow: target
                  ? 'inset 0 0 26px 6px rgba(250,204,21,0.5), 0 0 30px 6px rgba(250,204,21,0.28)'
                  : 'none',
              }}
              transition={{ duration: 0.55, ease: 'easeOut' }}
            />

            {/* Checkmate ring on the black king's square */}
            <motion.div
              className="absolute rounded-md"
              style={{ ...squarePos('e8'), width: '12.5%', height: '12.5%' }}
              animate={{
                boxShadow: mate
                  ? '0 0 0 4px rgba(239,68,68,0.9), 0 0 48px 14px rgba(239,68,68,0.5)'
                  : '0 0 0 0px rgba(239,68,68,0)',
              }}
              transition={{ duration: 0.5 }}
            />

            {/* Pieces */}
            {PIECES.map((piece) => {
              const square = piece.squares[step];
              const lastSquare =
                square ??
                [...piece.squares].reverse().find((s): s is string => s !== null) ??
                'a1';
              const pos = squarePos(lastSquare);
              const captured = square === null;
              const toppled = mate && piece.id === 'bK';

              return (
                <motion.div
                  key={piece.id}
                  className="absolute"
                  style={{ width: '12.5%', height: '12.5%', transformStyle: 'preserve-3d' }}
                  initial={false}
                  animate={{ ...pos, opacity: captured ? 0 : 1 }}
                  transition={{
                    left: { duration: 0.7, ease: [0.3, 0.9, 0.3, 1] },
                    top: { duration: 0.7, ease: [0.3, 0.9, 0.3, 1] },
                    opacity: { duration: captured ? 0.45 : 0.6, delay: captured ? 0.4 : 0 },
                  }}
                >
                  {/* Ground shadow, lying flat on the floor */}
                  <span className="absolute left-1/2 top-[58%] h-[34%] w-[62%] -translate-x-1/2 rounded-full bg-black/40 blur-[4px]" />
                  {/* Glyph — counter-rotated so it stands upright on the floor */}
                  <motion.span
                    className={[
                      'absolute inset-0 flex items-end justify-center leading-none',
                      'text-[clamp(26px,7vw,100px)]',
                      piece.white
                        ? 'text-[#f4eee1] [text-shadow:0_3px_4px_rgba(0,0,0,0.6),0_0_2px_#33241a,1px_0_2px_#33241a,-1px_0_2px_#33241a]'
                        : 'text-[#241a11] [text-shadow:0_3px_5px_rgba(0,0,0,0.55),0_0_10px_rgba(255,214,150,0.18)]',
                    ].join(' ')}
                    style={{ transformOrigin: '50% 100%', transform: `rotateX(-${BOARD_TILT}deg)` }}
                    animate={{ rotateZ: toppled ? 72 : 0 }}
                    transition={{
                      duration: 0.75,
                      delay: toppled ? 0.6 : 0,
                      ease: [0.35, 1.4, 0.6, 1],
                    }}
                  >
                    {piece.glyph}
                  </motion.span>
                </motion.div>
              );
            })}
          </div>
        </motion.div>
      </div>

      {/* Fog — the far ranks dissolve into the dark. Taller on mobile, where
          the shorter hero leaves the board's horizon lower in the frame. */}
      <div className="absolute inset-x-0 top-0 h-[80%] bg-gradient-to-b from-[#081209] from-35% via-[#081209]/80 to-transparent sm:h-[62%]" />

      {/* Stage light falling on the mate — a warm key light + green accent */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(52% 40% at 50% 84%, rgba(244,238,225,0.10) 0%, transparent 70%), radial-gradient(40% 30% at 50% 88%, rgba(34,197,94,0.08) 0%, transparent 70%)',
        }}
      />

      {/* Dust motes drifting up through the light */}
      {!reduceMotion &&
        MOTES.map((m, i) => (
          <motion.span
            key={i}
            className="absolute rounded-full bg-primary-300/40"
            style={{ left: m.left, bottom: m.bottom, width: m.size, height: m.size }}
            animate={{ y: [0, -56], opacity: [0, 0.55, 0] }}
            transition={{
              duration: m.duration,
              delay: m.delay,
              repeat: Infinity,
              ease: 'linear',
            }}
          />
        ))}

      {/* Broadcast caption over the front of the board */}
      <div className="absolute bottom-3 left-1/2 z-10 -translate-x-1/2 sm:bottom-5">
        <motion.div
          key={step}
          initial={reduceMotion ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="flex items-center gap-2.5 rounded-full border border-white/10 bg-black/45 px-4 py-1.5 backdrop-blur-md"
        >
          <span className="relative flex h-2 w-2">
            {!reduceMotion && (
              <span
                className={[
                  'absolute inline-flex h-full w-full animate-ping rounded-full opacity-60',
                  mate ? 'bg-red-500' : 'bg-primary-400',
                ].join(' ')}
              />
            )}
            <span
              className={[
                'relative inline-flex h-2 w-2 rounded-full',
                mate ? 'bg-red-500' : 'bg-primary-400',
              ].join(' ')}
            />
          </span>
          <span
            className={[
              'font-mono text-xs sm:text-sm tracking-wide whitespace-nowrap',
              mate ? 'text-red-300' : 'text-white/75',
            ].join(' ')}
          >
            {CAPTIONS[step]}
          </span>
        </motion.div>
      </div>
    </div>
  );
}
