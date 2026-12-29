'use client';

import React, { useState, useCallback, useEffect, useRef } from 'react';
import { Chess, Square, PieceSymbol } from 'chess.js';
import { ChessBoard } from './ChessBoard';
import { StatusPlate, type PlateTone } from './StatusPlate';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { parseUciMove } from '@/lib/chess';
import { playSound } from '@/lib/sound';
import {
  Lightbulb,
  Check,
  X,
  RotateCcw,
  ChevronRight,
} from 'lucide-react';

interface PuzzleBoardProps {
  fen: string;
  moves: string[]; // Correct move sequence in UCI format
  rating?: number;
  themes?: string[];
  onSolved?: () => void;
  onFailed?: () => void;
  onSkip?: () => void;
  showRating?: boolean;
  showHintButton?: boolean;
  showRetryButton?: boolean;
  /** Small line on the status plate, e.g. the name of the puzzle mode. */
  label?: React.ReactNode;
  /** Readout on the right of the status plate, e.g. the rush clock. */
  readout?: React.ReactNode;
  /** Extra content under the controls. */
  children?: React.ReactNode;
  /**
   * When true (default), the solved message auto-advances via `onSkip` after
   * AUTO_ADVANCE_MS. Set to `false` for slow-review modes (spaced repetition,
   * daily) where you want the user to sit with the final position and click
   * Next manually.
   */
  autoAdvance?: boolean;
  className?: string;
}

type PuzzleState = 'playing' | 'correct' | 'incorrect' | 'solved';

// How long the winning move stays on the board (green flash) before the
// next step is offered — so the move is visible, not snapped away instantly.
const SOLVE_REVEAL_MS = 700;
// How long the solved message stays visible before auto-advancing (only when
// `onSkip` is supplied — i.e. there's somewhere to advance to).
const AUTO_ADVANCE_MS = 1800;
// How long the opponent's in-between reply waits, so the user can follow it.
const OPPONENT_REPLY_MS = 450;

/**
 * Interactive puzzle board component
 * Validates user moves against the solution and provides feedback
 */
export function PuzzleBoard({
  fen,
  moves,
  rating,
  themes,
  onSolved,
  onFailed,
  onSkip,
  showRating = true,
  showHintButton = true,
  showRetryButton = true,
  label,
  readout,
  children,
  autoAdvance = true,
  className,
}: PuzzleBoardProps) {
  // Game state
  const [game] = useState(() => new Chess(fen));
  const [currentFen, setCurrentFen] = useState(fen);
  const [moveIndex, setMoveIndex] = useState(0);
  const [puzzleState, setPuzzleState] = useState<PuzzleState>('playing');
  const [showHint, setShowHint] = useState(false);
  // Number of times the user pressed "Show hint" for this puzzle instance.
  const [hintsUsed, setHintsUsed] = useState(0);
  // Number of wrong moves the user made before finding the solution. Distinct
  // from `hintsUsed` — a wrong move is a mistake, not a hint request.
  const [wrongAttempts, setWrongAttempts] = useState(0);
  const [lastMove, setLastMove] = useState<{ from: Square; to: Square } | null>(null);

  // Track pending timers + mount status so a fast unmount/skip can't fire
  // setState callbacks (or double-call onSolved) after the board is gone.
  const timersRef = useRef<Set<ReturnType<typeof setTimeout>>>(new Set());
  const mountedRef = useRef(true);
  const solvedFiredRef = useRef(false);

  useEffect(() => {
    mountedRef.current = true;
    const timers = timersRef.current;
    return () => {
      mountedRef.current = false;
      timers.forEach(clearTimeout);
      timers.clear();
    };
  }, []);

  /** Schedule a callback that no-ops if the board has already unmounted. */
  const safeTimeout = useCallback((fn: () => void, ms: number) => {
    const id = setTimeout(() => {
      timersRef.current.delete(id);
      if (mountedRef.current) fn();
    }, ms);
    timersRef.current.add(id);
    return id;
  }, []);

  /** Fire `onSolved` at most once for this puzzle instance. */
  const fireSolved = useCallback(() => {
    if (solvedFiredRef.current) return;
    solvedFiredRef.current = true;
    playSound('success');
    onSolved?.();
  }, [onSolved]);

  // Solver's color — SNAPSHOT at mount from the initial FEN. Reading
  // `game.turn()` on every render would flip the board mid-puzzle every time
  // the engine's in-between reply lands (turn flips → orientation prop flips
  // → board rotates for ~500ms → turn flips back → board rotates again). We
  // want the perspective to stay fixed to the solver's side for the whole
  // puzzle.
  const [playerColor] = useState<'w' | 'b'>(() => game.turn());

  // Auto-advance once the solved message has been visible for AUTO_ADVANCE_MS —
  // but only when there's a "next" to advance to (`onSkip` provided) AND the
  // caller opted into auto-advance (`autoAdvance`). Review-style modes turn
  // this off so the user studies the final position and clicks Next manually.
  useEffect(() => {
    if (puzzleState !== 'solved' || !onSkip || !autoAdvance) return;
    const timers = timersRef.current;
    const id = safeTimeout(() => {
      onSkip();
    }, AUTO_ADVANCE_MS);
    return () => {
      clearTimeout(id);
      timers.delete(id);
    };
  }, [puzzleState, onSkip, autoAdvance, safeTimeout]);

  // Handle user move
  const handleMove = useCallback(
    (from: Square, to: Square, promotion?: PieceSymbol): boolean => {
      if (puzzleState !== 'playing') return false;

      // Get the expected move
      const expectedMoveUci = moves[moveIndex];
      if (!expectedMoveUci) return false;

      const expected = parseUciMove(expectedMoveUci);

      // Check if the move matches
      const userMoveUci = `${from}${to}${promotion || ''}`;
      const isCorrect =
        from === expected.from &&
        to === expected.to &&
        (expected.promotion ? promotion === expected.promotion : true);

      if (isCorrect) {
        // Make the move
        try {
          const played = game.move({ from, to, promotion: promotion || undefined });
          setCurrentFen(game.fen());
          setLastMove({ from, to });
          playSound(played.captured ? 'capture' : 'move');

          // Check if puzzle is complete
          if (moveIndex >= moves.length - 1) {
            // Flash the winning move green first, THEN reveal the solved panel,
            // so the user sees their move land instead of the board vanishing.
            setPuzzleState('correct');
            safeTimeout(() => {
              setPuzzleState('solved');
              fireSolved();
            }, SOLVE_REVEAL_MS);
          } else {
            // Show correct feedback briefly
            setPuzzleState('correct');

            // Make opponent's response after a short delay
            safeTimeout(() => {
              const opponentMoveUci = moves[moveIndex + 1];
              if (opponentMoveUci) {
                const oppMove = parseUciMove(opponentMoveUci);
                let oppPlayed;
                try {
                  oppPlayed = game.move({
                    from: oppMove.from,
                    to: oppMove.to,
                    promotion: oppMove.promotion,
                  });
                } catch {
                  // Skip a malformed engine reply rather than crashing the board.
                  return;
                }
                playSound(oppPlayed.captured ? 'capture' : 'move');
                setCurrentFen(game.fen());
                setLastMove({ from: oppMove.from, to: oppMove.to });
                setMoveIndex(moveIndex + 2);

                // Check if that was the last move
                if (moveIndex + 2 >= moves.length) {
                  setPuzzleState('correct');
                  safeTimeout(() => {
                    setPuzzleState('solved');
                    fireSolved();
                  }, SOLVE_REVEAL_MS);
                } else {
                  setPuzzleState('playing');
                }
              }
            }, OPPONENT_REPLY_MS);
          }

          return true;
        } catch {
          return false;
        }
      } else {
        // Wrong move — count as a mistake, NOT as a hint.
        playSound('error');
        setPuzzleState('incorrect');
        setWrongAttempts((n) => n + 1);
        onFailed?.();

        // Reset after showing feedback
        safeTimeout(() => {
          setPuzzleState('playing');
        }, 1000);

        return false;
      }
    },
    [game, moves, moveIndex, puzzleState, onFailed, safeTimeout, fireSolved]
  );

  // Show hint
  const handleShowHint = () => {
    setShowHint(true);
    setHintsUsed((h) => h + 1);
    // Hide hint after 3 seconds
    safeTimeout(() => setShowHint(false), 3000);
  };

  // Retry puzzle
  const handleRetry = () => {
    // Clear any pending flash/opponent-reply timers from the previous attempt.
    timersRef.current.forEach(clearTimeout);
    timersRef.current.clear();
    solvedFiredRef.current = false;
    game.load(fen);
    setCurrentFen(fen);
    setMoveIndex(0);
    setPuzzleState('playing');
    setShowHint(false);
    setLastMove(null);
    // Reset per-attempt counters so a fresh retry doesn't carry over the
    // hints/mistakes from the previous failed try.
    setHintsUsed(0);
    setWrongAttempts(0);
  };

  // Get hint highlight
  const getHintHighlight = () => {
    if (!showHint || puzzleState !== 'playing') return undefined;

    const expectedMove = moves[moveIndex];
    if (!expectedMove) return undefined;

    const { from } = parseUciMove(expectedMove);
    return {
      [from]: { background: 'rgba(255, 201, 60, 0.65)' },
    };
  };

  const side = playerColor === 'w' ? 'White' : 'Black';
  const finished = puzzleState === 'solved' || (puzzleState === 'correct' && moveIndex >= moves.length - 1);

  const plate = (): { title: string; detail: string; tone: PlateTone } => {
    if (finished) {
      const slips = [
        hintsUsed > 0 && `${hintsUsed} hint${hintsUsed === 1 ? '' : 's'}`,
        wrongAttempts > 0 && `${wrongAttempts} wrong ${wrongAttempts === 1 ? 'try' : 'tries'}`,
      ].filter(Boolean);
      return {
        title: 'Solved!',
        detail: slips.length > 0 ? `With ${slips.join(' and ')}` : 'First try, no hints',
        tone: 'right',
      };
    }
    if (puzzleState === 'correct') return { title: 'Correct!', detail: 'Now watch the reply', tone: 'right' };
    if (puzzleState === 'incorrect') return { title: 'Not that one', detail: 'Have another look', tone: 'wrong' };
    return {
      title: `${side} to move`,
      detail:
        moveIndex > 0
          ? 'Keep going, find the next move'
          : moves.length > 2
            ? 'Find the best moves'
            : 'Find the best move',
      tone: 'active',
    };
  };

  const feedback = finished || puzzleState === 'correct' ? 'right' : puzzleState === 'incorrect' ? 'wrong' : null;

  return (
    <div className={cn('board-stage', className)}>
      <StatusPlate className="stage-head" label={label} action={readout} {...plate()} />

      <div className="stage-board relative">
        <ChessBoard
          boardWidth={800}
          customFen={currentFen}
          interactive={puzzleState === 'playing'}
          onMove={handleMove}
          // Drive selection / legal-move highlighting from THIS puzzle's chess
          // instance, not the global play-page game (was the source of the
          // "wrong color highlights" bug on Black-to-move puzzles).
          localGame={game}
          boardOrientation={playerColor === 'b' ? 'black' : 'white'}
          customSquareStyles={{
            ...getHintHighlight(),
            ...(lastMove
              ? {
                  [lastMove.from]: { background: 'rgba(255, 201, 60, 0.55)' },
                  [lastMove.to]: { background: 'rgba(255, 201, 60, 0.55)' },
                }
              : {}),
          }}
        />

        {/* Right/wrong frame: leaves the pieces visible so the move can be seen. */}
        {feedback && (
          <div
            aria-hidden
            className={cn(
              'pointer-events-none absolute inset-0 border-[6px] animate-in fade-in duration-150',
              feedback === 'right' ? 'border-green-600' : 'border-red-600'
            )}
          >
            <span
              className={cn(
                'absolute right-0 top-0 flex h-10 w-10 items-center justify-center text-white',
                feedback === 'right' ? 'bg-green-600' : 'bg-red-600'
              )}
            >
              {feedback === 'right' ? <Check className="h-6 w-6" /> : <X className="h-6 w-6" />}
            </span>
          </div>
        )}
      </div>

      <div className="stage-foot flex flex-col gap-4">
        {(showHintButton || showRetryButton || onSkip) && (
          <div className="flex gap-2">
            {showHintButton && puzzleState !== 'solved' && (
              <Button
                onClick={handleShowHint}
                disabled={showHint || puzzleState !== 'playing'}
                className="h-11 flex-1 bg-signal px-2 text-ink hover:bg-signal/85"
              >
                <Lightbulb className="mr-2 h-4 w-4" />
                {showHint ? 'Hint shown' : 'Show hint'}
              </Button>
            )}
            {showRetryButton && (
              <Button variant="outline" onClick={handleRetry} className="h-11 flex-1 px-2">
                <RotateCcw className="mr-2 h-4 w-4" />
                {puzzleState === 'solved' ? 'Replay' : 'Restart'}
              </Button>
            )}
            {onSkip && (
              <Button
                variant={puzzleState === 'solved' ? 'default' : 'outline'}
                onClick={onSkip}
                className="h-11 flex-1 px-2"
              >
                {puzzleState === 'solved' ? 'Next' : 'Skip'}
                <ChevronRight className="ml-1 h-4 w-4" />
              </Button>
            )}
          </div>
        )}

        {((showRating && rating) || (themes && themes.length > 0)) && (
          <p className="text-sm text-muted-foreground">
            {showRating && rating && (
              <span className="mr-2 font-mono font-semibold text-foreground">Rated {rating}</span>
            )}
            {themes?.slice(0, 3).join(', ')}
          </p>
        )}

        {children}
      </div>
    </div>
  );
}
