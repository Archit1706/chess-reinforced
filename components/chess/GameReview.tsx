'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Chess } from 'chess.js';
import type { Move, Square } from 'chess.js';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { cn } from '@/lib/utils';
import { analyzeGame, normalizeScore } from '@/lib/analysis';
import { initEngine } from '@/lib/stockfish';
import { getMoveClassificationColor, parseUciMove } from '@/lib/chess';
import type { AnalyzedMove, GameAnalysis, MoveClassification } from '@/types/chess';
import {
  BarChart3,
  Loader2,
  X,
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  SkipBack,
  SkipForward,
  AlertCircle,
  SlidersHorizontal,
} from 'lucide-react';
import { ChessBoard } from './ChessBoard';
import { CoachNote, GuessPrompt, LineControls, type Demo } from '@/components/coach/CoachNote';
import { CoachSettings, useCoach } from '@/components/coach/CoachSettings';
import { CoachSummary } from '@/components/coach/CoachSummary';
import { factsOf } from '@/lib/coach/facts';
import { explain, isMoment, sayMove, type Voice } from '@/lib/coach/speak';
import { askStockfish } from '@/lib/openings/verdict';


interface GameReviewProps {
  /** Verbose chess.js history (e.g. from the game store). */
  moves: Move[];
  /** Jump the parent's board to the position after ply `index` (optional). */
  onSelectMove?: (index: number) => void;
  /** Analysis depth per position (lower = faster). */
  depth?: number;
  /** Fires once the full-game analysis completes (e.g. to derive practice puzzles). */
  onAnalyzed?: (analysis: GameAnalysis) => void;
  /**
   * Fill the parent's height (board left, scrollable move list right on large
   * screens). Use inside a full-screen dialog; leave off for inline embeds,
   * where the component sizes to its content.
   */
  fullHeight?: boolean;
  /** The reader's side. Leave it out when two people share the screen. */
  playerColor?: 'white' | 'black';
  className?: string;
}

/** Time each move of a played-out line stays on the board. */
const DEMO_MS = 1100;
/** A move this close to the engine's own is a right answer too. */
const AS_GOOD_CP = 40;

type Status = 'idle' | 'analyzing' | 'done' | 'error';

const CLASSIFICATION_LABEL: Record<MoveClassification, string> = {
  best: 'Best',
  excellent: 'Excellent',
  good: 'Good',
  inaccuracy: 'Inaccuracy',
  mistake: 'Mistake',
  blunder: 'Blunder',
  book: 'Book',
};

const CLASSIFICATION_DESC: Record<MoveClassification, string> = {
  best: "The engine's top choice.",
  excellent: 'Nearly the best move — barely worse.',
  good: 'A solid move with a small giveaway.',
  inaccuracy: 'Not the best. You handed over a small edge.',
  mistake: 'A meaningful error — a clearly better move was available.',
  blunder: 'A serious error that changes the evaluation significantly.',
  book: 'A well-known opening move.',
};

const NOTABLE = new Set<MoveClassification>(['inaccuracy', 'mistake', 'blunder']);

/** White-POV eval for display; shows mates as "#". */
function formatWhiteEval(cp: number): string {
  if (Math.abs(cp) >= 20_000) return cp > 0 ? '#' : '-#';
  const pawns = cp / 100;
  return `${pawns > 0 ? '+' : ''}${pawns.toFixed(1)}`;
}

/** Turn a UCI move (`"e2e4"` / `"e7e8q"`) into board squares, safely. */
function uciSquares(uci: string): { from: Square; to: Square } | null {
  if (!uci || uci.length < 4) return null;
  try {
    const parsed = parseUciMove(uci);
    return { from: parsed.from, to: parsed.to };
  } catch {
    return null;
  }
}

/**
 * Runs a full-game Stockfish review and renders:
 * - Accuracy per side + summary of inaccuracies/mistakes/blunders
 * - An **eval sparkline** across the game (click any point to jump)
 * - An **interactive board** with prev/next + skip-to-next-mistake controls,
 *   drawing arrows for the move played (red) vs the engine's best (green)
 *   whenever the current move is notable
 * - The coach (components/coach), which explains each move in words for the
 *   player's level and plays the lines out on the board
 * - Clickable move-by-move list with tooltips explaining each classification
 */
export function GameReview({
  moves,
  onSelectMove,
  depth = 12,
  onAnalyzed,
  fullHeight = false,
  playerColor,
  className,
}: GameReviewProps) {
  const [status, setStatus] = useState<Status>('idle');
  const [progress, setProgress] = useState({ done: 0, total: 0 });
  const [result, setResult] = useState<GameAnalysis | null>(null);
  const [error, setError] = useState<string | null>(null);
  // ply 0 = starting position; ply N = position after the Nth half-move.
  const [ply, setPly] = useState(0);
  const abortRef = useRef<AbortController | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  // A line the coach is playing out, and the tries at finding a better move, for the current ply.
  const [demo, setDemo] = useState<Demo | null>(null);
  const [revealed, setRevealed] = useState<Set<number>>(new Set());
  // Stepping through the line by hand stops it playing on its own.
  const [playing, setPlaying] = useState(false);
  const [guessNote, setGuessNote] = useState<string | undefined>();
  const guessRef = useRef(0);
  const boardRef = useRef<HTMLDivElement | null>(null);
  const coachRef = useRef<HTMLDivElement | null>(null);

  /** On a phone the coach's text sits below the board: bring the board back when something happens on it. */
  const showBoard = useCallback(() => {
    const box = boardRef.current?.getBoundingClientRect();
    if (box && (box.top < 64 || box.bottom > window.innerHeight)) boardRef.current?.scrollIntoView({ block: 'start', behavior: 'smooth' });
  }, []);

  const startReview = useCallback(async () => {
    if (moves.length === 0) return;
    const controller = new AbortController();
    abortRef.current = controller;
    setStatus('analyzing');
    setError(null);
    setProgress({ done: 0, total: moves.length + 1 });

    try {
      const analysis = await analyzeGame(moves, {
        depth,
        signal: controller.signal,
        onProgress: (done, total) => setProgress({ done, total }),
      });
      setResult(analysis);
      setStatus('done');
      // Start with the coach's summary of the whole game.
      setPly(0);
      setSettingsOpen(false);
      onAnalyzed?.(analysis);
    } catch (e) {
      if (e instanceof DOMException && e.name === 'AbortError') {
        setStatus('idle');
        return;
      }
      console.error('Game review failed:', e);
      setError('Analysis failed. Please try again.');
      setStatus('error');
    } finally {
      abortRef.current = null;
    }
  }, [moves, depth, onAnalyzed]);

  // Start loading Stockfish now, so it's ready when the review is requested
  // (a saved game can be opened without ever visiting the play page).
  useEffect(() => {
    void initEngine();
  }, []);

  const cancel = useCallback(() => abortRef.current?.abort(), []);

  // -------- Interactive-board derived state (memoized, cheap) --------

  const { level, style } = useCoach();
  const you = playerColor ? (playerColor === 'white' ? 'w' : 'b') : null;
  const voice = useMemo<Voice>(() => ({ level, style, you }), [level, style, you]);
  const facts = useMemo(() => (result ? factsOf(result) : []), [result]);
  const current = ply > 0 ? facts[ply - 1] : undefined;
  const note = useMemo(() => (current ? explain(current, voice) : null), [current, voice]);

  // The better move stays hidden until it is found, for the reader's own slips.
  const guessing =
    style.guess && !!current?.best && !current.isBest && !revealed.has(ply) && (you === null || current.move.color === you) && isMoment(current, voice);
  const demoLine = current && demo ? (demo.kind === 'played' ? current.playedLine : current.bestLine) : null;
  const demoMove = demo && demoLine ? demoLine[demo.at - 1] : undefined;

  // `result.moves[i].fen` is the position after ply i+1.
  const currentFen = useMemo(() => {
    if (!result || !current) return new Chess().fen();
    if (demo && demoLine) return demoLine[demo.at - 1]?.after ?? demoLine[0].before;
    return guessing ? current.move.before : current.analyzed.fen;
  }, [result, current, demo, demoLine, guessing]);

  // Play the line out, one move at a time.
  useEffect(() => {
    if (!demo || !demoLine || demo.at >= demoLine.length || !playing) return;
    const timer = setTimeout(() => setDemo({ ...demo, at: demo.at + 1 }), DEMO_MS);
    return () => clearTimeout(timer);
  }, [demo, demoLine, playing]);

  // A Chess instance for the shown position, so ChessBoard takes its highlights
  // from here and not from the global game store.
  const localGame = useMemo(() => {
    try {
      return new Chess(currentFen);
    } catch {
      return new Chess();
    }
  }, [currentFen]);

  // The move that produced the current position (null at ply 0).
  const currentMove: AnalyzedMove | null = useMemo(() => {
    if (!result || ply === 0) return null;
    return result.moves[ply - 1] ?? null;
  }, [result, ply]);

  // Arrows: red = actually played (notable only), green = engine's best (if
  // different from played). Non-notable moves show no arrows so the board
  // isn't visually noisy for good play.
  const arrows = useMemo<[Square, Square, string?][]>(() => {
    if (!currentMove || demo) return [];
    if (!NOTABLE.has(currentMove.classification)) return [];

    const list: [Square, Square, string?][] = [];
    // Move actually played — red.
    list.push([
      currentMove.move.from as Square,
      currentMove.move.to as Square,
      'rgb(239, 68, 68)',
    ]);
    // Engine's best — green — only if we have it AND it differs from the played move.
    if (currentMove.bestMove && !guessing) {
      const best = uciSquares(currentMove.bestMove);
      const playedUci = `${currentMove.move.from}${currentMove.move.to}${currentMove.move.promotion ?? ''}`;
      if (best && currentMove.bestMove !== playedUci) {
        list.push([best.from, best.to, 'rgb(34, 197, 94)']);
      }
    }
    return list;
  }, [currentMove, demo, guessing]);

  // Where the coach stops, for the "next mistake" / "previous mistake" jumps.
  const notablePlies = useMemo<number[]>(() => {
    return facts.filter((f) => isMoment(f, voice)).map((f) => f.ply);
  }, [facts, voice]);

  const setPlyAndSync = useCallback(
    (next: number) => {
      const clamped = Math.max(0, Math.min(moves.length, next));
      setPly(clamped);
      setDemo(null);
      setGuessNote(undefined);
      guessRef.current++;
      setSettingsOpen(false);
      // Also drive the parent's board when a coupling was provided (play page).
      // Parent's `onSelectMove(i)` uses 0-based move indices; clamped-1 matches.
      if (onSelectMove && clamped > 0) onSelectMove(clamped - 1);
    },
    [moves.length, onSelectMove]
  );

  const jumpToNextNotable = useCallback(
    (direction: 1 | -1) => {
      if (notablePlies.length === 0) return;
      const target =
        direction === 1
          ? notablePlies.find((p) => p > ply)
          : [...notablePlies].reverse().find((p) => p < ply);
      if (target != null) setPlyAndSync(target);
    },
    [notablePlies, ply, setPlyAndSync]
  );

  const showDemo = useCallback((next: Demo | null, auto = true) => {
    setPlaying(auto);
    setDemo(next);
  }, []);
  const stepDemo = useCallback(
    (by: 1 | -1) => {
      if (!demo || !demoLine) return;
      showDemo({ ...demo, at: Math.max(0, Math.min(demoLine.length, demo.at + by)) }, false);
    },
    [demo, demoLine, showDemo]
  );

  const reveal = useCallback(
    (message?: string) => {
      guessRef.current++;
      setRevealed((prev) => new Set(prev).add(ply));
      setGuessNote(message);
    },
    [ply]
  );

  // A try at the better move. Anything about as good as the engine's choice counts.
  const tryMove = useCallback(
    (from: Square, to: Square, promotion?: string): boolean => {
      if (!guessing || !current?.best) return false;
      const game = new Chess(current.move.before);
      let tried: Move;
      try {
        tried = game.move({ from, to, promotion });
      } catch {
        return false;
      }
      const name = sayMove(tried, style.moves === 'words');
      if (tried.san === current.best.san) {
        reveal('That’s it!');
        return true;
      }
      if (tried.san === current.move.san) {
        setGuessNote('That is the move from the game. Try another one.');
        return false;
      }
      const attempt = ++guessRef.current;
      setGuessNote(`Checking ${name}…`);
      const check = game.isCheckmate() ? Promise.resolve(Infinity) : askStockfish(tried.after).then((r) => r && -normalizeScore(r.cp, r.mate), () => null);
      void check.then((score) => {
        if (guessRef.current !== attempt) return;
        if (score !== null && score >= current.analyzed.before - AS_GOOD_CP) reveal(`${name.charAt(0).toUpperCase() + name.slice(1)} works too.`);
        else setGuessNote(score === null ? `${name.charAt(0).toUpperCase() + name.slice(1)} is not the move I have in mind. Try again.` : `There is something better than ${name}. Try again.`);
      });
      return false;
    },
    [guessing, current, style.moves, reveal]
  );

  // Keyboard navigation while the review is on screen: ←/→ step through moves,
  // ↑/↓ jump between mistakes, Home/End go to the start/end of the game.
  // Dialog (fullHeight) context only — inline embeds sit next to a GameViewer
  // that already owns the arrow keys, and two boards must not step at once.
  useEffect(() => {
    if (status !== 'done' || !fullHeight) return;
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (
        target instanceof HTMLInputElement ||
        target instanceof HTMLTextAreaElement ||
        settingsOpen ||
        target?.isContentEditable
      ) {
        return;
      }
      switch (event.key) {
        case 'ArrowLeft':
          event.preventDefault();
          if (demo) stepDemo(-1);
          else setPlyAndSync(ply - 1);
          break;
        case 'ArrowRight':
          event.preventDefault();
          if (demo) stepDemo(1);
          else setPlyAndSync(ply + 1);
          break;
        case 'ArrowUp':
          event.preventDefault();
          jumpToNextNotable(-1);
          break;
        case 'ArrowDown':
          event.preventDefault();
          jumpToNextNotable(1);
          break;
        case 'Home':
          event.preventDefault();
          setPlyAndSync(0);
          break;
        case 'End':
          event.preventDefault();
          setPlyAndSync(moves.length);
          break;
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [status, fullHeight, ply, setPlyAndSync, jumpToNextNotable, moves.length, demo, stepDemo, settingsOpen]);

  // Each explanation is read from its start.
  useEffect(() => {
    if (coachRef.current) coachRef.current.scrollTop = 0;
  }, [ply, settingsOpen]);

  // Auto-scroll the move list so the current move stays in view.
  const moveListRef = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    if (status !== 'done') return;
    const el = moveListRef.current?.querySelector<HTMLButtonElement>(
      `[data-ply="${ply}"]`
    );
    if (el) el.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }, [ply, status]);

  // -------- Render --------

  if (status === 'idle' || status === 'error') {
    return (
      <div className={cn('space-y-3', className)}>
        <p className="text-sm text-muted-foreground">
          The coach goes through the whole game and explains your mistakes in plain words, with the better
          move played out on the board. You can set how it talks to you once it is done.
        </p>
        {error && (
          <p className="text-sm text-red-500 flex items-center gap-2">
            <AlertTriangle className="h-4 w-4" />
            {error}
          </p>
        )}
        <Button onClick={startReview} disabled={moves.length === 0}>
          <BarChart3 className="h-4 w-4 mr-2" />
          {moves.length === 0 ? 'No moves to review' : 'Review game'}
        </Button>
      </div>
    );
  }

  if (status === 'analyzing') {
    const pct = progress.total ? Math.round((progress.done / progress.total) * 100) : 0;
    return (
      <div className={cn('space-y-3', className)}>
        <div className="flex items-center justify-between text-sm">
          <span className="flex items-center gap-2 text-muted-foreground">
            <Loader2 className="h-4 w-4 animate-spin" />
            Analyzing… {progress.done}/{progress.total}
          </span>
          <Button variant="ghost" size="sm" onClick={cancel}>
            <X className="h-4 w-4 mr-1" />
            Cancel
          </Button>
        </div>
        <Progress value={pct} />
      </div>
    );
  }

  // status === 'done'
  if (!result) return null;

  const noEngine = result.moves.every((m) => m.bestLine.length === 0 && m.replyLine.length === 0);
  // A won game can hide a missed mate behind a "best" grade: let the coach's words stand alone there.
  const label = currentMove && !(note?.tone === 'missed' && !NOTABLE.has(currentMove.classification)) ? CLASSIFICATION_LABEL[currentMove.classification] : undefined;
  const canPrev = ply > 0;
  const canNext = ply < moves.length;
  const isNotable = currentMove ? NOTABLE.has(currentMove.classification) : false;
  return (
    <TooltipProvider delayDuration={200}>
      <div
        className={cn(
          'flex flex-col gap-4 lg:grid lg:grid-cols-[minmax(0,1.35fr)_minmax(300px,1fr)] lg:gap-6',
          fullHeight ? 'h-full min-h-0' : 'lg:items-start',
          className
        )}
      >
        {/* Board column — the star of the show, sized to the space available */}
        <div
          className={cn(
            'rounded-lg border p-3 space-y-3 min-w-0',
            fullHeight && 'lg:min-h-0 lg:flex lg:flex-col lg:justify-center'
          )}
        >
          <div
            ref={boardRef}
            className="mx-auto w-full scroll-mt-20"
            style={{
              maxWidth: fullHeight
                ? 'min(680px, max(280px, calc(100vh - 350px)))'
                : 480,
            }}
          >
            <ChessBoard
              customFen={currentFen}
              interactive={guessing && !demo}
              onMove={tryMove}
              localGame={localGame}
              lastMove={demo ? (demoMove ? { from: demoMove.from, to: demoMove.to } : null) : undefined}
              boardOrientation={playerColor ?? 'white'}
              customArrows={arrows}
              boardWidth={680}
            />
          </div>

          {guessing && !demo && <GuessPrompt message={guessNote} onReveal={() => reveal()} />}
          {demo && (
            <LineControls
              demo={demo}
              length={demoLine?.length ?? 0}
              move={demoMove && sayMove(demoMove, style.moves === 'words')}
              onStep={stepDemo}
              onClose={() => showDemo(null)}
            />
          )}

          {/* Stepper controls */}
          <div className={cn('flex items-center justify-center sm:gap-1', demo && 'hidden')}>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setPlyAndSync(0)}
                  disabled={!canPrev}
                  aria-label="Go to start"
                >
                  <SkipBack className="h-4 w-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>Start of game</TooltipContent>
            </Tooltip>

            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => jumpToNextNotable(-1)}
                  disabled={notablePlies.length === 0 || !notablePlies.some((p) => p < ply)}
                  aria-label="Previous mistake"
                >
                  <AlertCircle className="h-4 w-4 text-orange-500" />
                  <ChevronLeft className="h-3 w-3 -ml-1" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>Previous mistake</TooltipContent>
            </Tooltip>

            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setPlyAndSync(ply - 1)}
                  disabled={!canPrev}
                  aria-label="Previous move"
                >
                  <ChevronLeft className="h-4 w-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>Previous move</TooltipContent>
            </Tooltip>

            <span className="text-xs text-muted-foreground tabular-nums min-w-[56px] sm:min-w-[80px] text-center">
              {ply}/{moves.length}
            </span>

            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setPlyAndSync(ply + 1)}
                  disabled={!canNext}
                  aria-label="Next move"
                >
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>Next move</TooltipContent>
            </Tooltip>

            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => jumpToNextNotable(1)}
                  disabled={notablePlies.length === 0 || !notablePlies.some((p) => p > ply)}
                  aria-label="Next mistake"
                >
                  <ChevronRight className="h-3 w-3 -mr-1" />
                  <AlertCircle className="h-4 w-4 text-orange-500" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>Next mistake</TooltipContent>
            </Tooltip>

            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setPlyAndSync(moves.length)}
                  disabled={!canNext}
                  aria-label="Go to end"
                >
                  <SkipForward className="h-4 w-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>End of game</TooltipContent>
            </Tooltip>
          </div>

          {/* Arrow legend (only visible when arrows are on the board) */}
          {isNotable && arrows.length > 0 && (
            <div className="flex items-center justify-center gap-4 text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-3 rounded" style={{ backgroundColor: 'rgb(239, 68, 68)' }} />
                Played
              </span>
              {arrows.length > 1 && (
                <span className="inline-flex items-center gap-1.5">
                  <span
                    className="h-2 w-3 rounded"
                    style={{ backgroundColor: 'rgb(34, 197, 94)' }}
                  />
                  Engine&apos;s move
                </span>
              )}
            </div>
          )}
        </div>

        {/* Details column — stats on top, the move list fills what's left */}
        <div
          className={cn(
            'flex flex-col gap-3 min-w-0',
            fullHeight && 'lg:h-full lg:min-h-0'
          )}
        >
          <section
            aria-label="Coach"
            className={cn('flex flex-col rounded-lg border', fullHeight && 'lg:min-h-[240px] lg:flex-[1_1_auto]')}
          >
            <div className="flex shrink-0 px-3 pt-2 sm:px-4 items-center justify-between gap-2">
              <h3 className="font-display text-sm font-bold">Coach</h3>
              <div className="flex items-center gap-1">
                {ply > 0 && !settingsOpen && (
                  <Button variant="ghost" size="sm" className="h-9" onClick={() => setPlyAndSync(0)}>
                    Summary
                  </Button>
                )}
                <Button variant="ghost" size="sm" className="h-9" aria-expanded={settingsOpen} onClick={() => setSettingsOpen((o) => !o)}>
                  <SlidersHorizontal className="mr-1.5 h-4 w-4" />
                  {settingsOpen ? 'Done' : 'Adjust'}
                </Button>
              </div>
            </div>
            <div ref={coachRef} className={cn('px-3 pb-3 pt-2 sm:px-4 sm:pb-4', fullHeight && 'lg:min-h-0 lg:overflow-y-auto')}>
            {settingsOpen ? (
              <CoachSettings />
            ) : (
              <div className="space-y-4">
                {noEngine && (
                  <p className="text-sm text-muted-foreground">
                    The full engine didn&apos;t load, so the coach can only say what it sees on the board. Reload the page and
                    review the game again for full explanations.
                  </p>
                )}
                {current && note ? (
                  !style.praise && (note.tone === 'good' || note.tone === 'neutral') ? (
                    <p className="text-sm text-muted-foreground">
                      <span className="font-mono font-semibold text-foreground">{current.move.san}</span> {label}
                    </p>
                  ) : (
                    <CoachNote
                      facts={current}
                      note={note}
                      voice={voice}
                      label={label}
                      hidden={guessing}
                      found={guessing ? undefined : guessNote}
                      playing={!!demo}
                      onDemo={(kind) => {
                        showDemo({ kind, at: kind === 'played' ? 1 : 0 });
                        showBoard();
                      }}
                    />
                  )
                ) : (
                  <CoachSummary facts={facts} analysis={result} voice={voice} onJump={(to) => { setPlyAndSync(to); showBoard(); }} />
                )}
              </div>
            )}
            </div>
            {!settingsOpen && notablePlies.some((p) => p > ply) && (
              <div className="shrink-0 border-t px-3 py-2 sm:px-4">
                <Button
                  className="h-11 w-full sm:w-auto"
                  onClick={() => {
                    jumpToNextNotable(1);
                    showBoard();
                  }}
                >
                  {ply === 0 ? `Go through ${notablePlies.length === 1 ? 'the one big moment' : `the ${notablePlies.length} big moments`}` : 'Next moment'}
                  <ChevronRight className="ml-1 h-4 w-4" />
                </Button>
              </div>
            )}
          </section>

          {/* Accuracy per side */}
          <div className="grid grid-cols-2 gap-3 shrink-0">
            <AccuracyCard
              label="White"
              accuracy={result.accuracy.white}
              acl={result.averageCentipawnLoss.white}
            />
            <AccuracyCard
              label="Black"
              accuracy={result.accuracy.black}
              acl={result.averageCentipawnLoss.black}
            />
          </div>

          {/* Mistake summary */}
          <div className="flex items-center gap-2 text-sm flex-wrap shrink-0">
            <SummaryPill color="#f7c631" label="Inaccuracies" count={result.inaccuracies} />
            <SummaryPill color="#ffa459" label="Mistakes" count={result.mistakes} />
            <SummaryPill color="#fa412d" label="Blunders" count={result.blunders} />
          </div>

          {/* Eval sparkline — click to jump anywhere in the game */}
          <div className="shrink-0">
            <EvalSparkline
              evals={result.moves.map((m) => m.evaluation)}
              currentPly={ply}
              onSelect={setPlyAndSync}
            />
          </div>

          {/* Move-by-move list */}
          <div
            ref={moveListRef}
            className={cn(
              'overflow-y-auto rounded-lg border divide-y',
              fullHeight
                ? 'max-h-[280px] lg:max-h-none lg:flex-[1_1_120px] lg:min-h-[120px]'
                : 'max-h-[280px] lg:max-h-[420px]'
            )}
          >
          {result.moves.map((m, i) => {
            const moveNumber = Math.floor(i / 2) + 1;
            const isWhite = i % 2 === 0;
            const notable = NOTABLE.has(m.classification);
            const isCurrent = ply === i + 1;
            return (
              <button
                key={i}
                data-ply={i + 1}
                onClick={() => setPlyAndSync(i + 1)}
                className={cn(
                  'w-full flex items-center gap-3 px-3 py-2 text-sm text-left transition-colors',
                  isCurrent ? 'bg-primary-100 dark:bg-primary-900/40' : 'hover:bg-muted/60'
                )}
              >
                <span className="w-10 text-muted-foreground tabular-nums shrink-0">
                  {isWhite ? `${moveNumber}.` : `${moveNumber}…`}
                </span>
                <span className="w-14 font-medium font-mono shrink-0">{m.move.san}</span>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <span
                      className="inline-flex items-center gap-1.5 flex-1 cursor-help"
                      style={{ color: getMoveClassificationColor(m.classification) }}
                    >
                      <span
                        className="h-2 w-2 rounded-full"
                        style={{
                          backgroundColor: getMoveClassificationColor(m.classification),
                        }}
                      />
                      {CLASSIFICATION_LABEL[m.classification]}
                      {notable && m.centipawnLoss > 0 && (
                        <span className="text-muted-foreground">
                          (-{(m.centipawnLoss / 100).toFixed(1)})
                        </span>
                      )}
                    </span>
                  </TooltipTrigger>
                  <TooltipContent className="max-w-[240px]">
                    {CLASSIFICATION_DESC[m.classification]}
                    {notable && m.centipawnLoss > 0 && (
                      <>
                        <br />
                        <span className="text-xs opacity-80">
                          You lost {(m.centipawnLoss / 100).toFixed(1)} pawns of evaluation.
                        </span>
                      </>
                    )}
                  </TooltipContent>
                </Tooltip>
                <span className="w-12 text-right font-mono text-muted-foreground tabular-nums shrink-0">
                  {formatWhiteEval(m.evaluation)}
                </span>
              </button>
            );
          })}
        </div>

          <div className="flex items-center justify-between gap-2 shrink-0">
            <Button variant="outline" size="sm" onClick={startReview}>
              <BarChart3 className="h-4 w-4 mr-2" />
              Re-run review
            </Button>
            {fullHeight && (
              <span className="text-xs text-muted-foreground hidden lg:inline">
                ← → moves · ↑ ↓ mistakes
              </span>
            )}
          </div>
        </div>
      </div>
    </TooltipProvider>
  );
}

/**
 * Dependency-free SVG line chart of white-POV evaluation across the game.
 * Positive area (white better) shades green; negative area (black better)
 * shades gray. Click anywhere to jump to that ply.
 */
function EvalSparkline({
  evals,
  currentPly,
  onSelect,
}: {
  evals: number[];
  currentPly: number;
  onSelect: (ply: number) => void;
}) {
  const width = 320;
  const height = 60;
  const midY = height / 2;
  const scaleY = midY - 4;
  const CLAMP = 1000; // ±10 pawns (~mate) — clamp to keep the graph readable.

  const points = useMemo(() => {
    // Include the starting eval (0) as point 0 so ply-index maps 1:1 with x.
    const raw = [0, ...evals];
    return raw.map((e, i) => {
      const clamped = Math.max(-CLAMP, Math.min(CLAMP, e));
      const x = raw.length > 1 ? (i / (raw.length - 1)) * width : 0;
      const y = midY - (clamped / CLAMP) * scaleY;
      return { x, y, raw: e };
    });
  }, [evals, midY, scaleY]);

  const linePath = points
    .map((p, i) => (i === 0 ? 'M' : 'L') + p.x.toFixed(1) + ',' + p.y.toFixed(1))
    .join(' ');

  // Separate area paths: above midline (white winning) shaded green,
  // below midline (black winning) shaded gray. Clip each to its half.
  const areaAbove =
    `M ${points[0].x},${midY} ` +
    points.map((p) => `L ${p.x.toFixed(1)},${Math.min(p.y, midY).toFixed(1)}`).join(' ') +
    ` L ${points[points.length - 1].x},${midY} Z`;
  const areaBelow =
    `M ${points[0].x},${midY} ` +
    points.map((p) => `L ${p.x.toFixed(1)},${Math.max(p.y, midY).toFixed(1)}`).join(' ') +
    ` L ${points[points.length - 1].x},${midY} Z`;

  const currentX =
    points[Math.min(currentPly, points.length - 1)]?.x ?? 0;

  const handleClick = (e: React.MouseEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const relX = ((e.clientX - rect.left) / rect.width) * width;
    const nearestIdx = Math.round((relX / width) * (points.length - 1));
    onSelect(Math.max(0, Math.min(evals.length, nearestIdx)));
  };

  return (
    <div className="rounded-lg border bg-muted/30 p-2 space-y-1">
      <div className="flex items-center justify-between text-[10px] text-muted-foreground px-1">
        <span>Eval</span>
        <span>ply {currentPly}/{evals.length}</span>
      </div>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        preserveAspectRatio="none"
        onClick={handleClick}
        className="w-full h-14 cursor-pointer select-none"
        role="img"
        aria-label="Evaluation graph across the game — click to jump"
      >
        {/* zero line */}
        <line
          x1="0"
          y1={midY}
          x2={width}
          y2={midY}
          stroke="currentColor"
          strokeOpacity="0.2"
          strokeDasharray="3,3"
        />
        {/* fills */}
        <path d={areaAbove} fill="rgb(34, 197, 94)" fillOpacity="0.18" />
        <path d={areaBelow} fill="rgb(120, 120, 120)" fillOpacity="0.18" />
        {/* eval line */}
        <path
          d={linePath}
          fill="none"
          stroke="rgb(34, 197, 94)"
          strokeWidth="1.5"
          strokeLinejoin="round"
          strokeLinecap="round"
        />
        {/* current-ply marker */}
        <line
          x1={currentX}
          y1="0"
          x2={currentX}
          y2={height}
          stroke="rgb(59, 130, 246)"
          strokeWidth="1.5"
        />
        <circle
          cx={currentX}
          cy={points[Math.min(currentPly, points.length - 1)]?.y ?? midY}
          r="3.5"
          fill="rgb(59, 130, 246)"
        />
      </svg>
    </div>
  );
}

function AccuracyCard({ label, accuracy, acl }: { label: string; accuracy: number; acl: number }) {
  return (
    <div className="flex flex-wrap items-baseline justify-between gap-x-2 rounded-md bg-muted px-3 py-1.5">
      <span className="text-sm text-muted-foreground">
        {label} <span className="text-lg font-bold text-foreground">{accuracy}%</span>
      </span>
      <span className="text-xs text-muted-foreground">avg loss {acl} cp</span>
    </div>
  );
}

function SummaryPill({
  color,
  label,
  count,
}: {
  color: string;
  label: string;
  count: number;
}) {
  return (
    <span
      className="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs"
      style={{ borderColor: `${color}55`, backgroundColor: `${color}12` }}
    >
      <span className="h-2 w-2 rounded-full" style={{ backgroundColor: color }} />
      <span className="font-medium">{label}</span>
      <span className="font-mono">{count}</span>
    </span>
  );
}
