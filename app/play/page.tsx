'use client';

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useGameStore } from '@/store/game-store';
import { saveGameResult } from '@/lib/games/client';
import { useUIStore } from '@/store/ui-store';
import { useUserStore } from '@/store/user-store';
import {
  ChessBoard,
  MoveHistory,
  GameControls,
  EvaluationBar,
  GameReview,
  OpponentBanter,
  PlayerStrip,
  StatusPlate,
} from '@/components/chess';
import type { PlateTone } from '@/components/chess/StatusPlate';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  BarChart3,
  ChevronDown,
  Download,
  FlipVertical,
  Lightbulb,
  Plus,
  RotateCcw,
  X,
} from 'lucide-react';
import Link from 'next/link';
import type { Square } from 'chess.js';
import { cn } from '@/lib/utils';
import {
  getComputerMove,
  MIN_ENGINE_ELO,
  initEngine,
  isEngineReady,
  analyzePosition,
  stopAnalysis,
} from '@/lib/stockfish';
import { getLocalBestMove } from '@/lib/local-engine';
import { parseUciMove, uciToSan } from '@/lib/chess';
import { botName, materialBalance } from '@/lib/banter';
import { LIVE_INDEX, viewedPly } from '@/lib/history-nav';
import { useKeyboardShortcuts } from '@/hooks/useKeyboardShortcuts';

// Minimum time the computer "thinks" before moving, so its reply is easy to follow.
const COMPUTER_MIN_THINK_MS = 650;

// Cap on the background search behind the evaluation bar.
const LIVE_ANALYSIS_MS = 1200;

const MATE_SCORE = 100_000;

/**
 * Wall-clock search budget for the computer's move, scaled by ELO. Using
 * `go movetime` instead of a fixed depth keeps reply latency predictable
 * (a depth-15 search can take many seconds on slow devices, which used to
 * trip the fallback race and freeze the UI in the synchronous JS engine).
 */
function computerMoveTime(elo: number): number {
  return Math.round(Math.max(300, Math.min(1400, 300 + (elo - 800) * 0.6)));
}

/**
 * Let the browser paint (e.g. the "Thinking…" indicator) before running a
 * long synchronous task on the main thread. Races a plain timeout against
 * requestAnimationFrame because rAF never fires in hidden/background tabs —
 * without the timeout the computer's move would stall until the tab refocuses.
 */
function yieldToPaint(): Promise<void> {
  return new Promise((resolve) => {
    let done = false;
    const finish = () => {
      if (!done) {
        done = true;
        resolve();
      }
    };
    requestAnimationFrame(() => setTimeout(finish, 0));
    setTimeout(finish, 60);
  });
}

// Difficulty presets
const difficultyPresets = [
  { name: 'Beginner', elo: 800, description: 'Just learning' },
  { name: 'Casual', elo: 1200, description: 'Knows the basics' },
  { name: 'Intermediate', elo: 1500, description: 'Club player' },
  { name: 'Advanced', elo: 1800, description: 'Tournament player' },
  { name: 'Expert', elo: 2000, description: 'Strong player' },
  { name: 'Master', elo: 2200, description: 'Master level' },
  { name: 'Grandmaster', elo: 2500, description: 'Top level' },
];

export default function PlayPage() {
  const {
    fen,
    turn,
    history,
    historyIndex,
    isGameOver,
    isCheckmate,
    isStalemate,
    isCheck,
    result,
    mode,
    playerColor,
    computerElo,
    config,
    evaluation,
    openingName,
    openingEco,
    resultRecorded,
    markResultRecorded,
    resumeSavedGame,
    setMode,
    setPlayerColor,
    setComputerElo,
    setEvaluation,
    setBestMove,
    newGame,
    movePiece,
    undo,
    flipBoard,
    getPgn,
  } = useGameStore();

  const {
    showEvaluation,
    autoAnalyze,
    showLegalMoves,
    toggleEvaluation,
    toggleLegalMoves,
    analysisDepth,
  } = useUIStore();
  const { recordGamePlayed, startSession } = useUserStore();

  const [engineReady, setEngineReady] = useState(false);
  const [isThinking, setIsThinking] = useState(false);
  const [showNewGameDialog, setShowNewGameDialog] = useState(false);
  const [showReview, setShowReview] = useState(false);
  const [showAnalysis, setShowAnalysis] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<string | null>(null);
  // Hint arrow (best move for the player), shown on demand during a game.
  const [hintArrow, setHintArrow] = useState<[Square, Square] | null>(null);
  const [hintLoading, setHintLoading] = useState(false);
  // Lets the user close the game-over overlay to study the final position.
  const [gameOverDismissed, setGameOverDismissed] = useState(false);
  // One-time "how to move" coach tip for first-time players. Guest-safe: the
  // seen-flag lives in localStorage and any access is tolerated to fail.
  const [showCoach, setShowCoach] = useState(false);
  useEffect(() => {
    try {
      if (!localStorage.getItem('chess-play-coached')) setShowCoach(true);
    } catch {
      /* private mode / storage disabled — just skip the tip */
    }
  }, []);
  const dismissCoach = useCallback(() => {
    setShowCoach(false);
    try {
      localStorage.setItem('chess-play-coached', '1');
    } catch {
      /* ignore */
    }
  }, []);
  // Length of the game when it was picked up again after a reload.
  const [resumedAt, setResumedAt] = useState<number | null>(null);
  // Track the FEN the computer last attempted to move from, so a failed engine
  // reply (illegal move / dead worker) can't loop the move-trigger effect.
  const computerLastFenRef = useRef<string | null>(null);

  const liveAnalysis = autoAnalyze || showAnalysis || showEvaluation;

  const playerToMove = mode === 'vsComputer' && !isGameOver && turn === playerColor;

  // Board/navigation keyboard shortcuts (arrows, F flip, Ctrl+Z undo, …).
  // "N" opens the new-game dialog instead of silently resetting the game.
  // Suspended while a dialog is open — the review dialog has its own keyboard
  // navigation and must not drive the underlying board at the same time.
  useKeyboardShortcuts({
    onNewGame: () => setShowNewGameDialog(true),
    disabled: showReview || showNewGameDialog,
  });

  // Initialize engine and session. Default to playing the computer so the
  // opponent responds immediately (instead of landing in free/both-sides mode).
  useEffect(() => {
    startSession();
    if (mode === 'free') {
      if (resumeSavedGame()) {
        setResumedAt(useGameStore.getState().history.length);
      } else {
        setMode('vsComputer');
        newGame();
      }
    }
    initEngine().then(setEngineReady);
    // Run once on mount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Make the computer move when it's its turn. Not gated on engineReady: if
  // Stockfish hasn't loaded, makeComputerMove falls back to the local engine,
  // so the computer always replies. Guards against re-firing on the same FEN
  // (which would loop forever if the engine returned an illegal move).
  useEffect(() => {
    if (
      mode === 'vsComputer' &&
      !isGameOver &&
      // Never move while the user is browsing history — the engine would
      // reply from a PAST position and truncate the rest of the game.
      historyIndex === -1 &&
      turn !== playerColor &&
      !isThinking &&
      computerLastFenRef.current !== fen
    ) {
      computerLastFenRef.current = fen;
      makeComputerMove();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, turn, playerColor, isGameOver, isThinking, fen, historyIndex]);

  // Reset the per-FEN guard whenever a new game starts so the computer can move
  // again from the fresh starting position.
  useEffect(() => {
    if (history.length === 0) computerLastFenRef.current = null;
  }, [history.length]);

  // Also clear the guard whenever it's the player's turn: after an undo the
  // player may replay the exact same move (same FEN), and a stale guard would
  // block the computer from ever replying to it.
  useEffect(() => {
    if (turn === playerColor) computerLastFenRef.current = null;
  }, [turn, playerColor, fen]);

  // Re-arm the trigger when the user returns from browsing history to the live
  // position, so a reply that was discarded mid-browse is re-requested.
  useEffect(() => {
    if (historyIndex === -1) computerLastFenRef.current = null;
  }, [historyIndex]);

  // Keep the evaluation bar and analysis line current while either is shown. Skips during the engine's
  // own turn so auto-analyze can't compete with the move search for the same
  // (serialized) engine slot.
  useEffect(() => {
    if (liveAnalysis && engineReady && !isThinking && turn === playerColor && !isGameOver) {
      analyzeCurrentPosition();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fen, liveAnalysis, engineReady, isThinking, turn, playerColor, isGameOver]);

  useEffect(() => {
    if (!isGameOver) setGameOverDismissed(false);
  }, [isGameOver]);

  // Record game result (stats) and persist the game to history, once. The flag is
  // in the store because coming back to this page mounts it again.
  useEffect(() => {
    if (!isGameOver || mode !== 'vsComputer' || resultRecorded) return;
    markResultRecorded();

    let gameResult: 'win' | 'loss' | 'draw' = 'draw';
    if (isCheckmate) {
      gameResult = turn === playerColor ? 'loss' : 'win';
    }
    recordGamePlayed(gameResult);

    // Only persist games that actually have moves.
    if (history.length > 0 && result && result !== '*') {
      void saveGameResult({
        pgn: getPgn(),
        result,
        playerColor,
        opponentType: 'computer',
        opponentElo: computerElo,
        openingName,
        openingEco,
      });
    }
  }, [
    resultRecorded,
    markResultRecorded,
    isGameOver,
    isCheckmate,
    turn,
    playerColor,
    mode,
    recordGamePlayed,
    history.length,
    result,
    computerElo,
    openingName,
    openingEco,
    getPgn,
  ]);

  const makeComputerMove = async () => {
    setIsThinking(true);
    const started = Date.now();
    try {
      let uciMove: string | null = null;

      // Prefer Stockfish when it's loaded, but cap the wait so a stuck/blocked
      // engine can't freeze the game; otherwise use the built-in local engine.
      // Stockfish can't play below its ELO floor; gentler levels use the
      // built-in engine, which makes beginner-like mistakes.
      if (computerElo >= MIN_ENGINE_ELO && isEngineReady()) {
        // Interrupt any in-flight analysis (auto-analyze / hint): searches are
        // serialized through one engine slot, so a pending depth search would
        // otherwise delay the computer's reply past the fallback race — which
        // is exactly the stutter this used to cause.
        stopAnalysis();
        const budget = computerMoveTime(computerElo);
        uciMove = await Promise.race<string | null>([
          getComputerMove(fen, computerElo, budget),
          // Generous cap: the movetime search should finish within its budget,
          // so this only catches a genuinely wedged worker.
          new Promise<null>((resolve) => setTimeout(() => resolve(null), budget + 3000)),
        ]);
      }
      if (!uciMove) {
        // The local engine is synchronous — give the browser one frame to
        // paint the "Thinking…" indicator before blocking the main thread.
        await yieldToPaint();
        uciMove = getLocalBestMove(fen, computerElo);
      }

      // Keep a minimum "thinking" pause so the move is easy to follow instead
      // of snapping instantly after the player moves.
      const elapsed = Date.now() - started;
      if (elapsed < COMPUTER_MIN_THINK_MS) {
        await new Promise((resolve) => setTimeout(resolve, COMPUTER_MIN_THINK_MS - elapsed));
      }

      // Discard the reply if the position changed while searching (the user
      // undid a move or is browsing history) — applying it would corrupt the
      // game. The history-return effect re-arms the trigger to search again.
      const stillCurrent = () => {
        const s = useGameStore.getState();
        return s.fen === fen && s.historyIndex === -1;
      };
      if (uciMove && stillCurrent()) {
        const { from, to, promotion } = parseUciMove(uciMove);
        movePiece(from, to, promotion, true);
      }
    } catch (error) {
      console.error('Error getting computer move:', error);
      // Last resort so the game never stalls.
      await yieldToPaint();
      const s = useGameStore.getState();
      if (s.fen === fen && s.historyIndex === -1) {
        const fallback = getLocalBestMove(fen, computerElo);
        if (fallback) {
          const { from, to, promotion } = parseUciMove(fallback);
          movePiece(from, to, promotion, true);
        }
      }
    } finally {
      setIsThinking(false);
    }
  };

  // Clear any shown hint whenever the position changes (a move was made).
  useEffect(() => {
    setHintArrow(null);
  }, [fen]);

  // Suggest the player's best move as an arrow. Prefers full-strength Stockfish
  // (the playing engine is ELO-limited), falling back to the local engine.
  //
  // Race-safe: captures the FEN at request time and discards the result if the
  // position has changed by the time the engine replies. Without this guard, a
  // hint requested at position X that resolves AFTER the player moves to Y
  // would paint a stale arrow on the new position.
  const getHint = async () => {
    if (!playerToMove || isThinking || hintLoading) return;
    const requestFen = fen;
    const isStale = () => useGameStore.getState().fen !== requestFen;

    setHintLoading(true);
    try {
      let uci: string | null = null;
      if (isEngineReady()) {
        // Free the serialized engine slot from any in-flight auto-analyze so
        // the hint search starts immediately instead of queueing.
        stopAnalysis();
        // Capped inside the engine, so no abandoned search keeps the slot busy.
        uci = (await analyzePosition(requestFen, 15, 1, 2000)).bestMove || null;
      }
      if (!uci) {
        // Synchronous search — let the spinner paint before blocking.
        await yieldToPaint();
        uci = getLocalBestMove(requestFen, 2200);
      }
      if (uci && !isStale()) {
        const { from, to } = parseUciMove(uci);
        setHintArrow([from as Square, to as Square]);
      }
    } catch (error) {
      console.error('Hint failed:', error);
      if (!isStale()) {
        await yieldToPaint();
        const fallback = getLocalBestMove(requestFen, 2200);
        if (fallback && !isStale()) {
          const { from, to } = parseUciMove(fallback);
          setHintArrow([from as Square, to as Square]);
        }
      }
    } finally {
      setHintLoading(false);
    }
  };

  const analyzeCurrentPosition = async () => {
    // Capture the analyzed position so a slow engine reply can't paint a
    // stale evaluation onto a newer position (the move already happened).
    const requestFen = fen;
    const isStale = () => useGameStore.getState().fen !== requestFen;
    try {
      const analysis = await analyzePosition(requestFen, analysisDepth, 1, LIVE_ANALYSIS_MS);
      if (isStale() || !analysis.bestMove) return;

      // UCI scores are from the side-to-move's perspective; the eval bar and
      // readout are White-POV. Normalize (also folds mate scores into cp).
      const sideToMove = requestFen.split(' ')[1];
      const cpSideToMove = analysis.mate != null
        ? (analysis.mate > 0 ? MATE_SCORE - analysis.mate : -MATE_SCORE - analysis.mate)
        : analysis.evaluation;
      const cpWhite = sideToMove === 'w' ? cpSideToMove : -cpSideToMove;

      setEvaluation(cpWhite);
      setBestMove(analysis.bestMove);
      const evalText =
        analysis.mate != null
          ? `#${Math.abs(analysis.mate)}`
          : `${cpWhite > 0 ? '+' : ''}${(cpWhite / 100).toFixed(2)}`;
      setAnalysisResult(
        `${evalText}, best is ${uciToSan(requestFen, analysis.bestMove) ?? analysis.bestMove}`
      );
    } catch (error) {
      console.error('Error analyzing position:', error);
    }
  };

  const handleStartNewGame = (color: 'w' | 'b' | 'random') => {
    const finalColor = color === 'random' ? (Math.random() > 0.5 ? 'w' : 'b') : color;
    setPlayerColor(finalColor);
    setMode('vsComputer');
    newGame();
    setResumedAt(null);
    setEvaluation(null);
    setAnalysisResult(null);
    setShowNewGameDialog(false);
  };

  const handleExportPgn = () => {
    const pgn = getPgn();
    const blob = new Blob([pgn], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `chess-game-${new Date().toISOString().split('T')[0]}.pgn`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleDifficultyChange = (elo: string) => {
    const newElo = parseInt(elo);
    setComputerElo(newElo);
  };

  const browsing = historyIndex !== LIVE_INDEX;
  const shownPly = viewedPly(historyIndex, history.length);
  const shownMoves = history.slice(0, shownPly);
  const playerLead = materialBalance(fen) * (playerColor === 'w' ? 1 : -1);
  const sideName = (color: 'w' | 'b') => (color === 'w' ? 'White' : 'Black');

  const outcome = (): { title: string; detail: string; tone: PlateTone } => {
    if (result === '1-0' || result === '0-1') {
      const won = (result === '1-0') === (playerColor === 'w');
      return {
        title: won ? 'You won' : 'You lost',
        detail: isCheckmate ? 'By checkmate' : 'Game over',
        tone: won ? 'win' : 'neutral',
      };
    }
    return { title: 'Draw', detail: isStalemate ? 'By stalemate' : 'Game over', tone: 'neutral' };
  };

  const status = (): { title: string; detail: string; tone: PlateTone } => {
    if (browsing) {
      return {
        title: shownPly === 0 ? 'Starting position' : `Move ${Math.ceil(shownPly / 2)}`,
        detail: 'Looking back. Go to the end to keep playing.',
        tone: 'neutral',
      };
    }
    if (isGameOver) return outcome();
    if (turn !== playerColor) {
      return { title: 'Thinking…', detail: `${botName(computerElo)} is choosing a move`, tone: 'neutral' };
    }
    if (isCheck) return { title: 'You’re in check', detail: 'Get your king to safety', tone: 'active' };
    if (resumedAt === history.length) {
      return { title: 'Your move', detail: 'Right where you left off', tone: 'active' };
    }
    return { title: 'Your move', detail: `You’re playing ${sideName(playerColor)}`, tone: 'active' };
  };
  const plate = status();
  // Mate scores are stored folded into centipawns (see analyzeCurrentPosition).
  const mateIn =
    evaluation !== null && Math.abs(evaluation) > MATE_SCORE / 2
      ? Math.sign(evaluation) * (MATE_SCORE - Math.abs(evaluation))
      : undefined;

  const strip = (color: 'w' | 'b', className: string) => {
    const isPlayer = color === playerColor;
    return (
      <PlayerStrip
        color={color}
        className={className}
        name={isPlayer ? 'You' : botName(computerElo)}
        rating={isPlayer ? undefined : computerElo}
        moves={shownMoves}
        lead={isPlayer ? playerLead : -playerLead}
        active={!isGameOver && turn === color}
      >
        {!isPlayer && <OpponentBanter />}
      </PlayerStrip>
    );
  };
  // Whoever sits at the top of the board gets the top strip, also after a flip.
  const topColor = config.orientation === 'w' ? 'b' : 'w';

  const actions = [
    {
      label: hintLoading ? 'Looking…' : 'Hint',
      Icon: Lightbulb,
      onClick: getHint,
      disabled: !playerToMove || browsing || isThinking || hintLoading,
      primary: true,
    },
    { label: 'Take back', Icon: RotateCcw, onClick: undo, disabled: history.length === 0 },
    { label: 'Flip', Icon: FlipVertical, onClick: flipBoard, ariaLabel: 'Flip board' },
    {
      label: 'Review',
      Icon: BarChart3,
      onClick: () => setShowReview(true),
      disabled: history.length === 0,
      ariaLabel: 'Game review',
    },
  ];

  return (
    <div className="container mx-auto px-4 py-4 lg:py-6">
      <div
        className="board-stage"
        style={{ '--stage-chrome': showEvaluation ? '13rem' : '15rem' } as React.CSSProperties}
      >
        <StatusPlate
          className="stage-head"
          label={<h1 className="font-sans tracking-normal">Play the computer</h1>}
          title={plate.title}
          detail={plate.detail}
          tone={plate.tone}
          action={
            <Button
              onClick={() => setShowNewGameDialog(true)}
              className={cn(
                plate.tone === 'win'
                  ? 'bg-ink text-white hover:bg-ink/90'
                  : 'bg-white text-ink hover:bg-white/90'
              )}
            >
              <Plus className="mr-1.5 h-4 w-4" />
              New game
            </Button>
          }
        />

        <div className="stage-board flex flex-col">
          {/* Placed with `order`, so flipping the board doesn't reset the speech bubble. */}
          {strip('b', topColor === 'b' ? 'order-1' : 'order-3')}
          {strip('w', topColor === 'w' ? 'order-1' : 'order-3')}
          <div className="order-2 my-1 flex min-w-0 items-stretch gap-1 sm:my-2">
            {showEvaluation && (
              <EvaluationBar
                evaluation={evaluation}
                mate={mateIn}
                flipped={topColor === 'w'}
                className="shrink-0"
              />
            )}
            <div className="relative min-w-0 flex-1">
              <ChessBoard
                boardWidth={800}
                customArrows={hintArrow ? [[hintArrow[0], hintArrow[1], 'rgb(34, 197, 94)']] : []}
              />

              {/* Dismissible so the final position can be studied, and hidden
                  while stepping back through the moves. */}
              {isGameOver && !gameOverDismissed && !browsing && (
                <div className="absolute inset-0 flex items-center justify-center bg-ink/50 p-4">
                  <div
                    className={cn(
                      'relative w-full max-w-xs rounded-md p-6',
                      plate.tone === 'win' ? 'bg-signal text-ink' : 'bg-flood text-white'
                    )}
                  >
                    <button
                      onClick={() => setGameOverDismissed(true)}
                      className="absolute right-2 top-2 rounded-md p-1.5 opacity-70 transition-opacity hover:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-current"
                      aria-label="Close and view the board"
                    >
                      <X className="h-4 w-4" />
                    </button>
                    <p className="font-display text-4xl font-extrabold tracking-tight">{plate.title}</p>
                    <p className="mt-1 text-sm">
                      {plate.detail} after {Math.ceil(history.length / 2)} moves
                    </p>
                    <div className="mt-5 grid gap-2">
                      <Button
                        onClick={() => setShowReview(true)}
                        className="bg-ink text-white hover:bg-ink/90"
                      >
                        <BarChart3 className="mr-2 h-4 w-4" />
                        See what decided it
                      </Button>
                      <Button
                        onClick={() => setShowNewGameDialog(true)}
                        className="bg-white text-ink hover:bg-white/90"
                      >
                        Play again
                      </Button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="stage-foot flex flex-col gap-3">
          <div className="grid grid-cols-4 gap-2">
            {actions.map(({ label, Icon, onClick, disabled, primary, ariaLabel }) => (
              <Button
                key={ariaLabel ?? (primary ? 'Hint' : label)}
                variant="outline"
                onClick={onClick}
                disabled={disabled}
                aria-label={ariaLabel}
                className={cn(
                  'h-16 flex-col gap-1 px-1 text-xs',
                  primary && 'border-signal bg-signal text-ink hover:bg-signal/85 hover:text-ink'
                )}
              >
                <Icon className="h-5 w-5" />
                {label}
              </Button>
            ))}
          </div>

          {/* First-visit coach tip — how to make a move (dismiss = never again) */}
          {showCoach && mode === 'vsComputer' && (
            <div role="note" className="flex items-start gap-2 rounded-md bg-accent p-3 pl-4 text-sm">
              <p className="min-w-0 flex-1">
                <span className="font-semibold">New to chess?</span> You’re playing {sideName(playerColor)}.
                Drag a piece, or tap it and then tap a marked square. Press Hint when you’re stuck.
              </p>
              <button
                onClick={dismissCoach}
                aria-label="Dismiss tip"
                className="shrink-0 rounded-md p-1 text-muted-foreground transition-colors hover:text-foreground"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          )}

          <section
            aria-label="Moves"
            className="flex flex-col rounded-md border border-border bg-card lg:min-h-0 lg:flex-1"
          >
            <p className="flex min-h-11 items-center gap-2 border-b border-border px-4 py-2 text-sm">
              {openingName ? (
                <>
                  <span className="font-mono text-xs text-muted-foreground">{openingEco}</span>
                  <span className="font-medium">{openingName}</span>
                </>
              ) : (
                <span className="font-medium">Moves</span>
              )}
            </p>
            {/* The list scrolls inside whatever height the board leaves it. */}
            <div className="relative h-44 lg:h-auto lg:min-h-36 lg:flex-1">
              <MoveHistory className="absolute inset-0 py-1 pr-2" />
            </div>
            {showAnalysis && !isGameOver && (
              <p className="border-t border-border px-4 py-2.5 font-mono text-sm" aria-live="polite">
                {analysisResult ?? (engineReady ? 'Waiting for your turn…' : 'Loading the engine…')}
              </p>
            )}
            <GameControls className="border-t border-border" />
          </section>

          <details className="group rounded-md border border-border bg-card">
            <summary className="flex h-11 cursor-pointer list-none items-center justify-between rounded-md px-4 text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring [&::-webkit-details-marker]:hidden">
              Game options
              <ChevronDown className="h-4 w-4 transition-transform group-open:rotate-180" />
            </summary>
            <div className="space-y-4 border-t border-border p-4">
              <Select value={computerElo.toString()} onValueChange={handleDifficultyChange}>
                <SelectTrigger aria-label="Computer difficulty">
                  <SelectValue placeholder="Select difficulty" />
                </SelectTrigger>
                <SelectContent>
                  {difficultyPresets.map((preset) => (
                    <SelectItem key={preset.elo} value={preset.elo.toString()}>
                      {preset.name}{' '}
                      <span className="font-mono text-xs text-muted-foreground">{preset.elo}</span>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {[
                { label: 'Evaluation bar', checked: showEvaluation, onChange: toggleEvaluation },
                { label: 'Show the best move in text', checked: showAnalysis, onChange: setShowAnalysis },
                { label: 'Mark legal moves', checked: showLegalMoves, onChange: toggleLegalMoves },
              ].map(({ label, checked, onChange }) => (
                <div key={label} className="flex items-center justify-between text-sm">
                  <span>{label}</span>
                  <Switch checked={checked} onCheckedChange={onChange} aria-label={label} />
                </div>
              ))}
              <Button
                variant="outline"
                className="w-full"
                onClick={handleExportPgn}
                disabled={history.length === 0}
              >
                <Download className="mr-2 h-4 w-4" />
                Export PGN
              </Button>
            </div>
          </details>
        </div>
      </div>

      {/* Game Review Dialog — near-fullscreen on large displays so the board
          and move list get real estate; small screens scroll vertically. */}
      <Dialog open={showReview} onOpenChange={setShowReview}>
        <DialogContent className="flex flex-col w-[96vw] max-w-[1280px] h-[94vh] max-h-[94vh] sm:h-[92vh] sm:max-h-[92vh] overflow-hidden gap-3">
          <DialogHeader className="shrink-0">
            <DialogTitle>Game Review</DialogTitle>
            <DialogDescription>
              The coach explains what went wrong and what was better. Click a move or use the
              arrow keys to step through the game.
            </DialogDescription>
          </DialogHeader>
          <div className="flex-1 min-h-0 overflow-y-auto lg:overflow-hidden">
            {/* No onSelectMove coupling: the review has its own board, and
                driving the underlying live game to historical positions from
                here risks the engine replying out of the past. */}
            <GameReview
              moves={history}
              playerColor={mode === 'vsComputer' ? (playerColor === 'w' ? 'white' : 'black') : undefined}
              fullHeight
            />
          </div>
        </DialogContent>
      </Dialog>

      {/* New Game Dialog */}
      <Dialog open={showNewGameDialog} onOpenChange={setShowNewGameDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader className="text-left">
            <DialogTitle className="text-2xl font-extrabold">New game</DialogTitle>
            <DialogDescription>Pick a level, then a side to start.</DialogDescription>
          </DialogHeader>

          <div role="radiogroup" aria-label="Level" className="overflow-hidden rounded-md border border-border">
            {difficultyPresets.map((preset) => {
              const selected = computerElo === preset.elo;
              return (
                <button
                  key={preset.elo}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => handleDifficultyChange(preset.elo.toString())}
                  className={cn(
                    'flex h-11 w-full items-center gap-3 border-b border-border px-4 text-left text-sm transition-colors last:border-b-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring',
                    selected ? 'bg-flood text-white focus-visible:ring-signal' : 'bg-card hover:bg-accent'
                  )}
                >
                  <span className="font-semibold">{preset.name}</span>
                  <span className={selected ? 'opacity-90' : 'text-muted-foreground'}>
                    {preset.description}
                  </span>
                  <span className="ml-auto font-mono text-xs">{preset.elo}</span>
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-3 gap-2">
            {(
              [
                { side: 'w', label: 'White', swatch: 'bg-white text-ink' },
                {
                  side: 'random',
                  label: 'Random',
                  swatch: 'bg-[linear-gradient(135deg,#fff_50%,#10163a_50%)] text-transparent',
                },
                { side: 'b', label: 'Black', swatch: 'bg-ink text-white' },
              ] as const
            ).map(({ side, label, swatch }) => (
              <Button
                key={side}
                variant="outline"
                onClick={() => handleStartNewGame(side)}
                className="h-auto flex-col gap-2 py-3 hover:border-signal"
              >
                <span
                  aria-hidden
                  className={cn(
                    'flex h-10 w-10 items-center justify-center rounded-md border border-border text-2xl leading-none',
                    swatch
                  )}
                >
                  ♚{'\uFE0E'}
                </span>
                {label}
              </Button>
            ))}
          </div>
          <p className="text-center text-sm text-muted-foreground">
            Someone with you?{' '}
            <Link
              href="/two-player"
              className="font-medium text-primary-600 underline underline-offset-4 dark:text-primary-300"
            >
              Play each other on this device
            </Link>
          </p>
        </DialogContent>
      </Dialog>
    </div>
  );
}
