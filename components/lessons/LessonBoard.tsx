'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Chessboard } from 'react-chessboard';
import { Chess, Square, type PieceSymbol, type Move } from 'chess.js';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { useContainerWidth } from '@/hooks/useContainerWidth';
import { getLocalBestMove } from '@/lib/local-engine';
import {
  Play,
  Pause,
  RotateCcw,
  ChevronLeft,
  ChevronRight,
  Hand,
  Loader2,
  CheckCircle2,
  XCircle,
  Lightbulb,
  Eye,
  Undo2,
} from 'lucide-react';
import { framesFromMoves, numberedLine } from '@/lib/lessons/line';
import { playoutOutcome, targetLabel, type Outcome, type Target } from '@/lib/lessons/playout';
import { boardTheme } from '@/lib/board-theme';

const BOARD_STYLE = {
  ...boardTheme,
} as const;

interface LessonBoardProps {
  /** Explicit FEN frames to animate through (overrides moves). */
  frames?: string[];
  /** Legal SAN/UCI moves from `fen`; expanded to frames when `frames` is absent. */
  moves?: string[];
  /** Starting FEN (interactive sandbox, or animation start). */
  fen?: string;
  /** Let the reader drag legal moves from `fen`. */
  interactive?: boolean;
  /**
   * Interactive mode only: after the reader moves, the board answers with an
   * engine reply (local pure-JS engine) so the sandbox plays back like a
   * mini-opponent instead of a static diagram.
   */
  respond?: boolean;
  /**
   * Interactive mode only: turns the board into a checkable challenge. The
   * reader must play one of these moves (SAN like `exd5`/`Nf6+`, or UCI like
   * `d4d5`); a correct move is confirmed, a wrong-but-legal move is taken back
   * with a "try again" prompt. When set, `respond` is ignored (a challenge
   * verifies one move rather than playing on).
   */
  solution?: string[];
  /** Challenge only: a nudge revealed by the "Hint" button. */
  hint?: string;
  /** Challenge only: a short explanation shown after the correct move. */
  success?: string;
  /** Challenge only: the objective shown above the board. */
  goal?: string;
  /** Challenge of several moves: the reader's, the board's reply, and so on. */
  line?: string[];
  /** Comments on `moves`, by index. */
  notes?: (string | undefined)[];
  /** Challenge only: what to say about particular wrong moves, by SAN. */
  wrong?: Record<string, string>;
  /** With `respond`: when the exercise counts as done. */
  target?: Target;
  /** Ask which piece a pawn becomes. */
  choose?: boolean;
  /** Called once when a challenge ends. `clean` means no wrong move and no peeking. */
  onSolved?: (clean: boolean) => void;
  /** Auto-play the animation on mount. */
  autoPlay?: boolean;
  flip?: boolean;
  caption?: string;
  boardWidth?: number;
  className?: string;
}

const START_FEN = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';

/**
 * Visual learning aid for lessons. Two modes:
 *  - animate: steps through a sequence of positions (play/pause/step/loop)
 *  - interactive: a sandbox where the reader drags legal moves (chess.js-validated)
 */
export function LessonBoard({
  frames,
  moves,
  fen,
  interactive = false,
  respond = false,
  solution,
  line,
  notes,
  wrong,
  target,
  choose,
  onSolved,
  hint,
  success,
  goal,
  autoPlay = false,
  flip = false,
  caption,
  boardWidth = 360,
  className,
}: LessonBoardProps) {
  const orientation = flip ? 'black' : 'white';

  if (interactive) {
    return (
      <InteractiveBoard
        startFen={fen ?? START_FEN}
        orientation={orientation}
        respond={respond}
        solution={solution}
        line={line}
        wrong={wrong}
        target={target}
        choose={choose}
        onSolved={onSolved}
        hint={hint}
        success={success}
        goal={goal}
        caption={caption}
        boardWidth={boardWidth}
        className={className}
      />
    );
  }

  const resolvedFrames =
    frames && frames.length > 0
      ? frames
      : moves && moves.length > 0
        ? framesFromMoves(fen, moves)
        : [fen ?? START_FEN];

  return (
    <AnimatedBoard
      frames={resolvedFrames}
      line={moves && !frames?.length ? numberedLine(fen, moves) : []}
      notes={notes}
      orientation={orientation}
      autoPlay={autoPlay}
      caption={caption}
      boardWidth={boardWidth}
      className={className}
    />
  );
}

function AnimatedBoard({
  frames,
  line,
  notes,
  orientation,
  autoPlay,
  caption,
  boardWidth,
  className,
}: {
  frames: string[];
  /** The moves as text, one entry per frame after the first. */
  line: string[];
  notes?: (string | undefined)[];
  orientation: 'white' | 'black';
  autoPlay: boolean;
  caption?: string;
  boardWidth: number;
  className?: string;
}) {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(autoPlay && frames.length > 1);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  const [boardRef, containerWidth] = useContainerWidth<HTMLElement>();
  const width = containerWidth > 0 ? Math.min(boardWidth, containerWidth) : boardWidth;

  useEffect(() => {
    if (!playing) return;
    timer.current = setInterval(() => {
      setIndex((i) => {
        if (i >= frames.length - 1) {
          setPlaying(false); // stop on the final position, which is the point
          return i;
        }
        return i + 1;
      });
    }, notes ? 3500 : 1100);
    return () => {
      if (timer.current) clearInterval(timer.current);
    };
  }, [playing, frames.length, notes]);

  const single = frames.length <= 1;

  return (
    <figure
      ref={boardRef}
      className={cn('not-prose my-4 w-full mx-auto', className)}
      style={{ maxWidth: boardWidth }}
    >
      <Chessboard
        position={frames[index]}
        boardWidth={width}
        boardOrientation={orientation}
        arePiecesDraggable={false}
        animationDuration={400}
        {...BOARD_STYLE}
      />
      {!single && (
        <div className="mt-2 flex items-center justify-center gap-2">
          <Button variant="outline" size="icon" onClick={() => { setPlaying(false); setIndex((i) => Math.max(0, i - 1)); }} aria-label="Step back">
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <Button variant="outline" size="sm" onClick={() => { if (!playing && index === frames.length - 1) setIndex(0); setPlaying(!playing); }}>
            {playing ? <Pause className="h-4 w-4 mr-1" /> : <Play className="h-4 w-4 mr-1" />}
            {playing ? 'Pause' : 'Play'}
          </Button>
          <Button variant="outline" size="icon" onClick={() => { setPlaying(false); setIndex((i) => Math.min(frames.length - 1, i + 1)); }} aria-label="Step forward">
            <ChevronRight className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="icon" onClick={() => { setPlaying(false); setIndex(0); }} aria-label="Restart">
            <RotateCcw className="h-4 w-4" />
          </Button>
          <span className="text-xs text-muted-foreground tabular-nums w-10 text-center">
            {index + 1}/{frames.length}
          </span>
        </div>
      )}
      {line.length > 0 && (
        <p className="mt-2 flex flex-wrap justify-center gap-x-1.5 gap-y-0.5 font-mono text-sm">
          {line.map((move, i) => (
            <button
              key={i}
              type="button"
              onClick={() => { setPlaying(false); setIndex(i + 1); }}
              aria-current={index === i + 1 ? 'step' : undefined}
              className={cn(
                'px-1 hover:bg-muted',
                index === i + 1 && 'bg-signal text-ink hover:bg-signal'
              )}
            >
              {move}
            </button>
          ))}
        </p>
      )}
      {notes && (
        <p aria-live={playing ? 'off' : 'polite'} className="mt-2 flex min-h-[4.5rem] items-center border-l-4 border-signal bg-muted px-3 py-2 text-sm">
          {index === 0 ? 'Step through the moves. Each one is explained here.' : (notes[index - 1] ?? line[index - 1])}
        </p>
      )}
      {caption && (
        <figcaption className="mt-2 text-center text-sm text-muted-foreground max-w-[420px]">
          {caption}
        </figcaption>
      )}
    </figure>
  );
}

/** Delay before the board answers back, so the reader's move settles visually. */
const REPLY_DELAY_MS = 550;

/** Strip check/mate/annotation glyphs and case for lenient move comparison. */
function normalizeMoveToken(s: string): string {
  return s.replace(/[+#!?]/g, '').trim();
}

interface InteractiveBoardProps
  extends Pick<
    LessonBoardProps,
    'solution' | 'line' | 'wrong' | 'target' | 'choose' | 'onSolved' | 'hint' | 'success' | 'goal' | 'caption' | 'className'
  > {
  startFen: string;
  orientation: 'white' | 'black';
  respond: boolean;
  boardWidth: number;
}

const PROMOTIONS = [
  ['q', 'Queen'],
  ['r', 'Rook'],
  ['b', 'Bishop'],
  ['n', 'Knight'],
] as const;

type Feedback = { tone: 'good' | 'bad'; text: string } | null;

function InteractiveBoard({
  startFen,
  orientation,
  respond,
  solution,
  line,
  wrong,
  target,
  choose,
  onSolved,
  hint,
  success,
  goal,
  caption,
  boardWidth,
  className,
}: InteractiveBoardProps) {
  const game = useMemo(() => new Chess(startFen), [startFen]);
  const reader = startFen.split(' ')[1] as 'w' | 'b';
  const [fen, setFen] = useState(startFen);
  const [thinking, setThinking] = useState(false);
  const [selected, setSelected] = useState<Square | null>(null);
  const [last, setLast] = useState<[string, string] | null>(null);
  const [promoting, setPromoting] = useState<[string, string] | null>(null);
  const [feedback, setFeedback] = useState<Feedback>(null);
  /** Set once the exercise is over, either way. */
  const [done, setDone] = useState<Outcome | null>(null);
  const [hintShown, setHintShown] = useState(false);
  const clean = useRef(true);
  const replyTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [boardRef, containerWidth] = useContainerWidth<HTMLElement>();
  const width = containerWidth > 0 ? Math.min(boardWidth, containerWidth) : boardWidth;

  const isChallenge = Boolean(solution?.length || line?.length);

  useEffect(() => {
    return () => {
      if (replyTimer.current) clearTimeout(replyTimer.current);
    };
  }, []);

  /** Show the game as it now stands. */
  const sync = () => {
    const previous = game.history({ verbose: true }).at(-1);
    setLast(previous ? [previous.from, previous.to] : null);
    setFen(game.fen());
    setSelected(null);
  };

  const finish = (outcome: Outcome) => {
    setDone(outcome);
    setFeedback(null);
    if (outcome.won && isChallenge) onSolved?.(clean.current);
  };

  const judge = () => {
    if (!target) return;
    const moves = Math.ceil(game.history().length / 2);
    const outcome = playoutOutcome(game, startFen, target, moves);
    if (outcome) finish(outcome);
  };

  const later = (action: () => void) => {
    setThinking(true);
    replyTimer.current = setTimeout(() => {
      try {
        action();
      } finally {
        setThinking(false);
      }
    }, REPLY_DELAY_MS);
  };

  /** The reader's move was right: end, or play the board's part of the line. */
  const advance = () => {
    sync();
    const played = game.history().length;
    if (!line || played >= line.length || game.isCheckmate()) {
      finish({ won: true, text: success ?? '' });
      return;
    }
    setFeedback({ tone: 'good', text: 'Good. Keep going.' });
    later(() => {
      game.move(line[played]);
      sync();
      if (played + 1 >= line.length) finish({ won: true, text: success ?? '' });
    });
  };

  /** What a challenge accepts in the position now shown: any listed answer, or the next move of the line. */
  const accepted = () => (line ? [line[game.history().length]] : (solution ?? []));

  /** Judge a move that has just been made against what was accepted before it. */
  const isRight = (move: Move, answers: string[]): boolean => {
    const names = [move.san, move.lan].map(normalizeMoveToken);
    if (answers.some((a) => names.includes(normalizeMoveToken(a)))) return true;
    // Another checkmate is as good as the one we had in mind.
    return game.isCheckmate() && answers.some((a) => a.includes('#'));
  };

  const play = (from: string, to: string, promotion?: PieceSymbol): boolean => {
    if (thinking || done) return false;
    const answers = accepted();
    let move: Move;
    try {
      move = game.move({ from, to, promotion: promotion ?? 'q' });
    } catch {
      setSelected(null);
      return false;
    }
    if (choose && move.promotion && !promotion) {
      game.undo();
      setPromoting([from, to]);
      return false;
    }
    setPromoting(null);

    if (isChallenge) {
      if (isRight(move, answers)) {
        advance();
        return true;
      }
      game.undo();
      clean.current = false;
      const why = Object.entries(wrong ?? {}).find(([san]) => normalizeMoveToken(san) === normalizeMoveToken(move.san));
      setFeedback({ tone: 'bad', text: `${move.san}: ${why?.[1] ?? 'not this time. Look again.'}` });
      setSelected(null);
      return false;
    }

    sync();
    setFeedback(null);
    judge();
    if (respond && !game.isGameOver()) {
      later(() => {
        const uci = getLocalBestMove(game.fen(), target ? 1700 : 1200);
        if (uci) game.move(uci);
        sync();
        judge();
      });
    }
    return true;
  };

  /** Tap a piece, then where it goes. Works the same with a mouse. */
  const onSquareClick = (square: Square) => {
    if (thinking || done) return;
    if (selected && selected !== square && game.moves({ square: selected, verbose: true }).some((m) => m.to === square)) {
      play(selected, square);
      return;
    }
    setSelected(selected !== square && game.moves({ square }).length > 0 ? square : null);
  };

  const showSolution = () => {
    clean.current = false;
    game.move(accepted()[0]);
    advance();
  };

  const takeBack = () => {
    game.undo();
    if (respond && game.turn() !== reader) game.undo();
    setDone(null);
    sync();
  };

  const reset = () => {
    if (replyTimer.current) clearTimeout(replyTimer.current);
    setThinking(false);
    game.load(startFen);
    setPromoting(null);
    setFeedback(null);
    setDone(null);
    setHintShown(false);
    sync();
  };

  const styles: Record<string, React.CSSProperties> = {};
  for (const square of last ?? []) styles[square] = { backgroundColor: 'rgba(255, 201, 60, 0.45)' };
  if (selected) {
    styles[selected] = { backgroundColor: 'rgba(255, 201, 60, 0.75)' };
    for (const m of game.moves({ square: selected, verbose: true })) {
      styles[m.to] = {
        ...styles[m.to],
        backgroundImage: m.captured
          ? 'radial-gradient(circle, transparent 58%, rgba(0,0,0,0.3) 60%)'
          : 'radial-gradient(circle, rgba(0,0,0,0.25) 22%, transparent 24%)',
      };
    }
  }

  const turn = fen.split(' ')[1] === 'b' ? 'Black' : 'White';
  // Only checkmate and stalemate end a free board. Teaching positions with bare
  // kings are draws by the rules, but the reader should still get to move.
  const over = game.isCheckmate() || game.isStalemate();
  const headline = goal ?? (target ? targetLabel(target) : null);
  const GOOD = 'border-green-500/40 bg-green-500/10 text-green-700 dark:text-green-400';
  const BAD = 'border-amber-500/40 bg-amber-500/10 text-amber-700 dark:text-amber-400';

  let tone = 'border-border text-muted-foreground';
  let icon: React.ReactNode = <Hand className="h-4 w-4 shrink-0" />;
  let status = `${turn} to move`;
  if (done) {
    tone = done.won ? GOOD : BAD;
    icon = done.won ? <CheckCircle2 className="h-4 w-4 shrink-0" /> : <XCircle className="h-4 w-4 shrink-0" />;
    status = done.text || 'Correct!';
  } else if (over) {
    status = game.isCheckmate() ? 'Checkmate' : 'Stalemate: a draw';
  } else if (thinking) {
    icon = <Loader2 className="h-4 w-4 shrink-0 animate-spin" />;
    status = isChallenge ? 'Good. Now watch the reply.' : 'Thinking…';
  } else if (promoting) {
    status = 'What should the pawn become?';
  } else if (feedback) {
    tone = feedback.tone === 'good' ? GOOD : BAD;
    icon = feedback.tone === 'good' ? <CheckCircle2 className="h-4 w-4 shrink-0" /> : <XCircle className="h-4 w-4 shrink-0" />;
    status = feedback.text;
  }

  return (
    <figure ref={boardRef} className={cn('not-prose my-4 w-full mx-auto', className)} style={{ maxWidth: boardWidth }}>
      {headline && <p className="mb-2 text-center font-semibold text-foreground">{headline}</p>}
      <Chessboard
        position={fen}
        boardWidth={width}
        boardOrientation={orientation}
        onPieceDrop={(from, to) => play(from, to)}
        onPromotionCheck={() => false}
        onPieceDragBegin={(_piece, square) => {
          if (!thinking && !done) setSelected(square as Square);
        }}
        onSquareClick={onSquareClick}
        customSquareStyles={styles}
        animationDuration={200}
        {...BOARD_STYLE}
      />
      <p aria-live="polite" className={cn('mt-2 flex items-center gap-2 border px-3 py-2 text-sm font-medium', tone)}>
        {icon}
        {status}
      </p>
      {promoting && (
        <div className="mt-2 grid grid-cols-4 gap-1">
          {PROMOTIONS.map(([piece, name]) => (
            <Button key={piece} variant="outline" size="sm" className="px-1" onClick={() => play(promoting[0], promoting[1], piece)}>
              {name}
            </Button>
          ))}
        </div>
      )}
      <div className="mt-2 flex flex-wrap items-center justify-center gap-2">
        {!done && hint && (
          <Button variant="outline" size="sm" onClick={() => setHintShown(true)} disabled={hintShown}>
            <Lightbulb className="h-4 w-4 mr-1" />
            Hint
          </Button>
        )}
        {isChallenge && !done && (
          <Button variant="ghost" size="sm" onClick={showSolution} disabled={thinking}>
            <Eye className="h-4 w-4 mr-1" />
            {line && line.length > 1 ? 'Show move' : 'Show solution'}
          </Button>
        )}
        {!isChallenge && (
          <Button variant="outline" size="sm" onClick={takeBack} disabled={thinking || !last}>
            <Undo2 className="h-4 w-4 mr-1" />
            Take back
          </Button>
        )}
        <Button variant="ghost" size="sm" onClick={reset} disabled={fen === startFen && !feedback && !done}>
          <RotateCcw className="h-4 w-4 mr-1" />
          Reset
        </Button>
      </div>
      {hintShown && hint && !done && <p className="mt-1 text-center text-sm text-muted-foreground">{hint}</p>}
      {caption && <figcaption className="mt-1 text-center text-sm text-muted-foreground">{caption}</figcaption>}
    </figure>
  );
}
