'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Chess, type Color, type PieceSymbol, type Square } from 'chess.js';
import { BarChart3, Download, FlipVertical, Flag, Pause, Play, Plus, RotateCcw, X } from 'lucide-react';
import { ChessBoard, GameReview, MoveList, MoveStepper, PlayerStrip, StatusPlate } from '@/components/chess';
import type { PlateTone } from '@/components/chess/StatusPlate';
import { Clock } from '@/components/two-player/Clock';
import { SetupDialog } from '@/components/two-player/SetupDialog';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useWakeLock } from '@/hooks/useWakeLock';
import { materialBalance } from '@/lib/banter';
import { playSound } from '@/lib/sound';
import {
  checkTime,
  DEFAULT_SETUP,
  deserialize,
  finish,
  isPaused,
  newGame,
  other,
  pause,
  play,
  rematch,
  resultText,
  resume,
  serialize,
  takeBack,
  timeLabel,
  timeLeft,
  toPgn,
  turnOf,
  type FriendGame,
  type Result,
} from '@/lib/two-player/game';
import { cn } from '@/lib/utils';

const KEY = 'chess-two-player';
const SAVE_EVERY_MS = 5_000;
const LOW_TIME_MS = 10_000;
/** When passing the device: long enough to see the move before the board turns. */
const TURN_DELAY_MS = 700;

// Written out in full, or Tailwind drops the styles.
const FAR_SIDE: Record<Color, string> = { w: 'far-side-w', b: 'far-side-b' };

const now = () => performance.now();

function save(game: FriendGame) {
  try {
    localStorage.setItem(KEY, serialize(game, now()));
  } catch {
    // Private mode or full storage: the game goes on, it just isn't kept.
  }
}

function load(): FriendGame | null {
  try {
    return deserialize(localStorage.getItem(KEY));
  } catch {
    return null;
  }
}

function moveSound(game: FriendGame) {
  if (game.result) playSound('gameEnd');
  else if (game.moves.at(-1)?.san.includes('+')) playSound('check');
  else playSound(game.moves.at(-1)?.captured ? 'capture' : 'move');
}

type OpenDialog = 'setup' | 'end' | 'review' | null;

export default function TwoPlayerPage() {
  const [game, setGame] = useState<FriendGame>(() => newGame(DEFAULT_SETUP));
  const [loaded, setLoaded] = useState(false);
  /** Moves shown on the board; `null` follows the game. */
  const [viewed, setViewed] = useState<number | null>(null);
  const [bottom, setBottom] = useState<Color>('w');
  const [dialog, setDialog] = useState<OpenDialog>(null);
  const [resultClosed, setResultClosed] = useState(false);
  /** The clock was running when a dialog stopped it. */
  const resumeAfter = useRef(false);
  const latest = useRef(game);
  latest.current = game;

  const { setup, moves, result } = game;
  const turn = turnOf(game);
  const total = moves.length;
  const ply = viewed ?? total;
  const live = ply === total;
  const paused = isPaused(game);
  const running = game.since !== null;

  // ---- Keeping the game -------------------------------------------------

  useEffect(() => {
    const kept = load();
    if (kept) {
      setGame(kept);
      if (kept.setup.seating === 'pass') setBottom(turnOf(kept));
    }
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (loaded) save(game);
  }, [loaded, game]);

  useEffect(() => {
    if (!running) return;
    const timer = setInterval(() => save(latest.current), SAVE_EVERY_MS);
    // Leaving the page or switching apps stops the clock instead of losing on time.
    const onHide = () => {
      if (document.visibilityState === 'hidden') setGame((g) => pause(checkTime(g, now()), now()));
    };
    document.addEventListener('visibilitychange', onHide);
    return () => {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', onHide);
      save(latest.current);
    };
  }, [running]);

  // ---- The clock --------------------------------------------------------

  useEffect(() => {
    if (game.since === null) return;
    const left = timeLeft(game, turnOf(game), now());
    const out = setTimeout(() => {
      const next = checkTime(game, now());
      if (next === game) return;
      playSound('gameEnd');
      setViewed(null);
      setDialog(null);
      setGame(next);
    }, left + 5);
    const low = left > LOW_TIME_MS ? setTimeout(() => playSound('lowTime'), left - LOW_TIME_MS) : undefined;
    return () => {
      clearTimeout(out);
      clearTimeout(low);
    };
  }, [game]);

  useWakeLock(!result && total > 0 && !paused);

  // ---- Turning the board ------------------------------------------------

  useEffect(() => {
    if (setup.seating !== 'pass' || result || total === 0) return;
    const timer = setTimeout(() => setBottom(turn), TURN_DELAY_MS);
    return () => clearTimeout(timer);
  }, [setup.seating, result, total, turn]);

  // ---- Playing ----------------------------------------------------------

  const onMove = useCallback((from: Square, to: Square, promotion?: PieceSymbol) => {
    const next = play(latest.current, { from, to, promotion }, now());
    if (!next) return false;
    const moved = next.moves.length > latest.current.moves.length;
    latest.current = next;
    moveSound(next);
    setGame(next);
    setViewed(null);
    return moved;
  }, []);

  const start = (next: FriendGame) => {
    resumeAfter.current = false;
    setGame(next);
    setViewed(null);
    setBottom('w');
    setResultClosed(false);
    setDialog(null);
  };

  const openDialog = (kind: OpenDialog) => {
    resumeAfter.current = running;
    if (running) setGame((g) => pause(g, now()));
    setDialog(kind);
  };

  const closeDialog = () => {
    if (resumeAfter.current) setGame((g) => resume(g, now()));
    resumeAfter.current = false;
    setDialog(null);
  };

  const end = (outcome: Result) => {
    resumeAfter.current = false;
    playSound('gameEnd');
    setGame((g) => finish(g, outcome, now()));
    setViewed(null);
    setDialog(null);
  };

  const download = () => {
    const url = URL.createObjectURL(new Blob([toPgn(game, new Date())], { type: 'text/plain' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = `chess-game-${new Date().toISOString().split('T')[0]}.pgn`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const goTo = useCallback((next: number) => {
    const count = latest.current.moves.length;
    const clamped = Math.max(0, Math.min(count, next));
    setViewed(clamped === count ? null : clamped);
  }, []);

  useEffect(() => {
    if (dialog) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const step: Record<string, () => void> = {
        ArrowLeft: () => goTo(ply - 1),
        ArrowRight: () => goTo(ply + 1),
        ArrowUp: () => goTo(0),
        ArrowDown: () => goTo(Infinity),
        f: () => setBottom(other),
      };
      if (!step[e.key]) return;
      e.preventDefault();
      step[e.key]();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [dialog, ply, goTo]);

  // ---- Drawing ----------------------------------------------------------

  const lastMove = ply > 0 ? moves[ply - 1] : null;
  const fen = lastMove?.after;
  // A new object per position, which is what tells the board to look again.
  const shown = useMemo(() => new Chess(fen), [fen]);
  const lead = materialBalance(shown.fen());
  const far = other(bottom);
  const ending = resultText(game);

  const status = (): { title: string; detail: string; tone: PlateTone } => {
    if (!live) {
      return {
        title: ply === 0 ? 'Starting position' : `Move ${Math.ceil(ply / 2)}`,
        detail: result ? 'Looking back' : 'Looking back. Go to the end to keep playing.',
        tone: 'neutral',
      };
    }
    if (ending) return { ...ending, tone: result?.winner ? 'win' : 'neutral' };
    if (paused) return { title: 'Paused', detail: `${setup.names[turn]} to move`, tone: 'neutral' };
    if (total === 0) {
      return {
        title: `${setup.names.w} to start`,
        detail: setup.time ? `${timeLabel(setup.time)}. The first move starts the clock.` : 'No clock, no hurry',
        tone: 'active',
      };
    }
    return {
      title: `${setup.names[turn]} to move`,
      detail: shown.isCheck() ? 'Your king is in check' : turn === 'w' ? 'Playing White' : 'Playing Black',
      tone: 'active',
    };
  };
  const plate = status();

  const strip = (color: Color) => (
    <PlayerStrip
      key={color}
      color={color}
      className={cn(
        color === far ? 'order-1' : 'order-3',
        color === far && setup.seating === 'across' && 'rotate-180'
      )}
      name={setup.names[color]}
      moves={moves.slice(0, ply)}
      lead={color === 'w' ? lead : -lead}
      active={!result && turn === color}
      clock={setup.time && <Clock game={game} color={color} />}
    />
  );

  const actions = [
    paused
      ? { label: 'Resume', Icon: Play, onClick: () => setGame((g) => resume(g, now())), disabled: false }
      : { label: 'Pause', Icon: Pause, onClick: () => setGame((g) => pause(g, now())), disabled: !running },
    {
      label: 'Take back',
      Icon: RotateCcw,
      onClick: () => {
        setViewed(null);
        setGame((g) => takeBack(g, now()));
      },
      disabled: total === 0 || result !== null,
    },
    { label: 'Flip', Icon: FlipVertical, onClick: () => setBottom(other), disabled: false },
    result
      ? { label: 'Review', Icon: BarChart3, onClick: () => setDialog('review'), disabled: total === 0 }
      : { label: 'End game', Icon: Flag, onClick: () => openDialog('end'), disabled: total === 0 },
  ];

  return (
    <div className="container mx-auto px-4 py-4 lg:py-6">
      <div className="board-stage" style={{ '--stage-chrome': '15rem' } as React.CSSProperties}>
        <StatusPlate
          className="stage-head"
          label={<h1 className="font-sans tracking-normal">Two players, one board</h1>}
          title={plate.title}
          detail={plate.detail}
          tone={plate.tone}
          oneLine={!result}
          action={(total === 0 || result) && (
            <Button
              onClick={() => openDialog('setup')}
              className={cn(
                plate.tone === 'win' ? 'bg-ink text-white hover:bg-ink/90' : 'bg-white text-ink hover:bg-white/90'
              )}
            >
              <Plus className="mr-1.5 h-4 w-4" />
              {total === 0 ? 'Set up' : 'New game'}
            </Button>
          )}
        />

        <div className="stage-board flex flex-col">
          {strip('b')}
          {strip('w')}
          <div
            className={cn('relative order-2 my-1 min-w-0 sm:my-2', setup.seating === 'across' && FAR_SIDE[far])}
          >
            <ChessBoard
              boardWidth={800}
              localGame={shown}
              customFen={shown.fen()}
              lastMove={lastMove}
              boardOrientation={bottom}
              interactive={live && !paused && !result}
              onMove={onMove}
            />

            {paused && live && (
              <div className="absolute inset-0 flex items-center justify-center bg-ink/60 p-4">
                <Button
                  size="lg"
                  onClick={() => setGame((g) => resume(g, now()))}
                  className="bg-signal text-ink hover:bg-signal/85"
                >
                  <Play className="mr-2 h-5 w-5" />
                  Resume the game
                </Button>
              </div>
            )}

            {ending && live && !resultClosed && (
              <div className="absolute inset-0 flex items-center justify-center bg-ink/50 p-4">
                <div
                  className={cn(
                    'relative w-full max-w-xs rounded-md p-6',
                    result?.winner ? 'bg-signal text-ink' : 'bg-flood text-white'
                  )}
                >
                  <button
                    onClick={() => setResultClosed(true)}
                    className="absolute right-2 top-2 rounded-md p-1.5 opacity-70 transition-opacity hover:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-current"
                    aria-label="Close and view the board"
                  >
                    <X className="h-4 w-4" />
                  </button>
                  <p className="break-words pr-6 font-display text-3xl font-extrabold tracking-tight">{ending.title}</p>
                  <p className="mt-1 text-sm">{ending.detail}</p>
                  <div className="mt-5 grid gap-2">
                    <Button onClick={() => start(rematch(game))} className="bg-ink text-white hover:bg-ink/90">
                      {setup.names.w === DEFAULT_SETUP.names.w && setup.names.b === DEFAULT_SETUP.names.b
                        ? 'Play again'
                        : 'Rematch, swap colors'}
                    </Button>
                    <Button onClick={() => setDialog('review')} className="bg-white text-ink hover:bg-white/90">
                      <BarChart3 className="mr-2 h-4 w-4" />
                      See what decided it
                    </Button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="stage-foot flex flex-col gap-3">
          <div className="grid grid-cols-4 gap-2">
            {actions.map(({ label, Icon, onClick, disabled }) => (
              <Button
                key={label}
                variant="outline"
                onClick={onClick}
                disabled={disabled}
                className="h-16 flex-col gap-1 px-1 text-xs"
              >
                <Icon className="h-5 w-5" />
                {label}
              </Button>
            ))}
          </div>

          <section
            aria-label="Moves"
            className="flex flex-col rounded-md border border-border bg-card lg:min-h-0 lg:flex-1"
          >
            <div className="flex min-h-11 items-center justify-between border-b border-border py-1 pl-4 pr-1 text-sm">
              <span className="font-medium">Moves</span>
              <Button variant="ghost" size="sm" onClick={download} disabled={total === 0}>
                <Download className="mr-1.5 h-4 w-4" />
                Export PGN
              </Button>
            </div>
            <div className="relative h-44 lg:h-auto lg:min-h-36 lg:flex-1">
              <MoveList className="absolute inset-0 py-1 pr-2" moves={moves} ply={ply} onPly={goTo} />
            </div>
            <MoveStepper className="border-t border-border" ply={ply} total={total} onPly={goTo} />
          </section>
        </div>
      </div>

      <SetupDialog
        open={dialog === 'setup'}
        setup={setup}
        inProgress={total > 0 && !result}
        onStart={(next) => start(newGame(next))}
        onClose={closeDialog}
      />

      <Dialog open={dialog === 'end'} onOpenChange={(open) => !open && closeDialog()}>
        <DialogContent className="max-w-sm">
          <DialogHeader className="text-left">
            <DialogTitle className="text-2xl font-extrabold">End the game?</DialogTitle>
            <DialogDescription>
              {setup.time ? 'The clock is stopped while you decide.' : 'This can’t be undone.'}
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-2">
            {(['w', 'b'] as const).map((color) => (
              <Button
                key={color}
                variant="outline"
                size="lg"
                onClick={() => end({ winner: other(color), reason: 'resignation' })}
              >
                {setup.names[color]} resigns
              </Button>
            ))}
            <Button variant="outline" size="lg" onClick={() => end({ winner: null, reason: 'agreement' })}>
              You both agree to a draw
            </Button>
            <Button size="lg" onClick={closeDialog}>
              Keep playing
            </Button>
            {/* `resumeAfter` still holds, so backing out of the setup restarts the clock. */}
            <Button variant="ghost" onClick={() => setDialog('setup')}>
              Drop it and start a new one
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={dialog === 'review'} onOpenChange={(open) => !open && setDialog(null)}>
        <DialogContent className="flex h-[94vh] max-h-[94vh] w-[96vw] max-w-[1280px] flex-col gap-3 overflow-hidden sm:h-[92vh] sm:max-h-[92vh]">
          <DialogHeader className="shrink-0">
            <DialogTitle>Game Review</DialogTitle>
            <DialogDescription>
              {setup.names.w} played White, {setup.names.b} played Black. Click a move or use the arrow keys.
            </DialogDescription>
          </DialogHeader>
          <div className="min-h-0 flex-1 overflow-y-auto lg:overflow-hidden">
            <GameReview moves={moves} fullHeight />
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
