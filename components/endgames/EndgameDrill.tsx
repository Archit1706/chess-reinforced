'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Chess, type PieceSymbol, type Square } from 'chess.js';
import { Lightbulb, RotateCcw, Undo2 } from 'lucide-react';
import { ChessBoard, StatusPlate } from '@/components/chess';
import type { PlateTone } from '@/components/chess/StatusPlate';
import { Button } from '@/components/ui/button';
import { consult, fallbackMove } from '@/lib/endgames/engine';
import { drillOutcome, keeps, losing, stillThere } from '@/lib/endgames/referee';
import type { DrillPosition } from '@/lib/endgames/types';
import { targetLabel, type Outcome } from '@/lib/lessons/playout';
import { numberedFrom } from '@/lib/openings/types';
import { playSound } from '@/lib/sound';
import { initEngine } from '@/lib/stockfish';

const ARROW = 'rgba(255, 170, 0, 0.9)';
/** Shortest time before the board answers, so a reply can be followed. */
const REPLY_MS = 450;

interface Played {
  san: string;
  from: Square;
  to: Square;
  fen: string;
}

type State =
  | { kind: 'mine' }
  | { kind: 'thinking' }
  /** The last move gave the result away. `answer` is what punishes it. */
  | { kind: 'slipped'; san: string; answer?: string; losing: boolean }
  | { kind: 'over'; outcome: Outcome };

const uci = (move: string) => ({
  from: move.slice(0, 2) as Square,
  to: move.slice(2, 4) as Square,
  promotion: move[4] as PieceSymbol | undefined,
});

const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

interface Props {
  position: DrillPosition;
  /** Solved before, so the plan isn't given away at the start. */
  known: boolean;
  onStarted: () => void;
  /** Called once, when the position is won or held. `clean` means no slip and no arrow. */
  onFinished: (clean: boolean) => void;
  onRestart: () => void;
  /** Buttons for what comes next, shown when it is done. */
  next: React.ReactNode;
  children: React.ReactNode;
}

/** One go at one position. The parent remounts it (by `key`) to start again. */
export function EndgameDrill({ position, known, onStarted, onFinished, onRestart, next, children }: Props) {
  const { fen: start, target } = position;
  const side = start.split(' ')[1] as 'w' | 'b';
  const [played, setPlayed] = useState<Played[]>([]);
  const [state, setState] = useState<State>({ kind: 'mine' });
  const [planShown, setPlanShown] = useState(!known);
  const [arrow, setArrow] = useState<[Square, Square] | null>(null);
  const [noEngine, setNoEngine] = useState(false);
  const clean = useRef(true);
  /** Drops answers that arrive after a restart, a take-back or a new move. */
  const turn = useRef(0);
  useEffect(() => () => void turn.current++, []);

  // Have it ready by the time of the first move.
  useEffect(() => {
    let active = true;
    void initEngine().then((ok) => active && setNoEngine(!ok));
    return () => {
      active = false;
    };
  }, []);

  const last = played.at(-1);
  const fen = last?.fen ?? start;
  /** Rebuilt from the start, so repeated positions and the fifty-move rule count. */
  const game = useMemo(() => {
    const g = new Chess(start);
    played.forEach((m) => g.move(m.san));
    return g;
  }, [start, played]);
  const readerMoves = Math.ceil(played.length / 2);

  const finish = useCallback(
    (outcome: Outcome) => {
      setState({ kind: 'over', outcome });
      playSound(outcome.won ? 'success' : 'error');
      if (outcome.won) onFinished(clean.current);
      else clean.current = false;
    },
    [onFinished]
  );

  /** The board's side of a move: is the result still there, and what is the answer? */
  const respond = async (g: Chess, moves: Played[]) => {
    const id = ++turn.current;
    const count = Math.ceil(moves.length / 2);
    const now = drillOutcome(g, start, target, count, false);
    if (g.isGameOver() && now) return finish(now);

    setState({ kind: 'thinking' });
    const [reply] = await Promise.all([consult(g.fen(), (r) => keeps(target, r)).catch(() => null), pause(REPLY_MS)]);
    if (turn.current !== id) return;
    setNoEngine(!reply);
    const answer = reply?.pv[0] ?? fallbackMove(g.fen());
    if (!answer) return setState({ kind: 'mine' });

    const after = new Chess(g.fen());
    const move = after.move(uci(answer));
    if (reply && !keeps(target, reply)) {
      clean.current = false;
      playSound('error');
      return setState({ kind: 'slipped', san: moves[moves.length - 1].san, answer: move.san, losing: losing(reply) });
    }
    g.move(move.san);
    playSound(move.captured ? 'capture' : 'move');
    setPlayed([...moves, { san: move.san, from: move.from, to: move.to, fen: g.fen() }]);
    const outcome = drillOutcome(g, start, target, count, Boolean(reply));
    if (outcome) finish(outcome);
    else setState({ kind: 'mine' });
  };

  const onMove = (from: Square, to: Square, promotion?: PieceSymbol): boolean => {
    if (state.kind !== 'mine') return false;
    const g = new Chess(start);
    played.forEach((m) => g.move(m.san));
    try {
      const move = g.move({ from, to, promotion: promotion ?? 'q' });
      onStarted();
      playSound(move.captured ? 'capture' : 'move');
      const moves = [...played, { san: move.san, from: move.from, to: move.to, fen: g.fen() }];
      setPlayed(moves);
      setArrow(null);
      setPlanShown(false);
      void respond(g, moves);
      return true;
    } catch {
      return false;
    }
  };

  /** Back to before the reader's last move. */
  const takeBack = () => {
    turn.current++;
    const mine = played.length - (played.length % 2 === 1 ? 1 : 2);
    setPlayed(played.slice(0, mine));
    setState({ kind: 'mine' });
    return played[mine - 1]?.fen ?? start;
  };

  const showMove = async (at: string) => {
    clean.current = false;
    const id = turn.current;
    const written = at === start && position.first ? new Chess(start).move(position.first).lan : null;
    const reply = written ? null : await consult(at, (r) => stillThere(target, r)).catch(() => null);
    const best = written ?? reply?.pv[0] ?? fallbackMove(at);
    if (best && turn.current === id) setArrow([uci(best).from, uci(best).to]);
  };

  const goal = targetLabel(target);
  const holding = target.kind === 'hold';
  const plate = (): { title: string; detail: string; tone: PlateTone } => {
    if (state.kind === 'slipped') {
      return {
        title: holding ? `${state.san} loses` : `${state.san} lets the win go`,
        detail: state.answer
          ? `${side === 'w' ? 'Black' : 'White'} answers ${state.answer}, and ${!state.losing ? 'it is a draw' : holding ? 'you can’t hold it any more' : 'now you are losing'}.`
          : 'Take it back and try another move.',
        tone: 'wrong',
      };
    }
    if (state.kind === 'over') {
      const { won, text } = state.outcome;
      if (!won) return { title: 'Not this time', detail: text, tone: 'wrong' };
      const best = position.best && readerMoves > position.best ? ` Best play takes ${position.best}.` : '';
      const help = clean.current ? '' : ' You needed some help, so it comes back.';
      return {
        title: clean.current ? (holding ? 'Held!' : 'Well won!') : 'Done, with help',
        detail: `${text}${best}${help}`,
        tone: clean.current ? 'right' : 'win',
      };
    }
    if (state.kind === 'thinking') return { title: 'Checking your move', detail: goal, tone: 'neutral' };
    if (arrow) return { title: 'Follow the arrow', detail: position.idea, tone: 'active' };
    if (planShown) return { title: goal, detail: position.idea, tone: 'active' };
    return played.length === 0
      ? { title: goal, detail: 'Do you remember the plan?', tone: 'active' }
      : { title: 'Your move', detail: `${goal}. ${holding ? 'Still a draw.' : 'Still winning.'}`, tone: 'active' };
  };
  const shown = plate();
  // Without the engine nobody has checked, so don't claim it.
  if (noEngine && state.kind === 'mine' && played.length > 0 && !planShown && !arrow) shown.detail = goal;

  const wide = 'h-11 flex-1 px-2';
  return (
    <div className="board-stage">
      <StatusPlate
        className="stage-head min-h-[8.75rem] lg:min-h-[11rem]"
        label={`${position.name}, you play ${side === 'w' ? 'White' : 'Black'}`}
        action={
          <span className="font-mono text-sm" aria-label="Moves played">
            {holding ? `${Math.min(readerMoves, target.moves)}/${target.moves}` : readerMoves}
          </span>
        }
        {...shown}
      />
      <div className="stage-board">
        <ChessBoard
          boardWidth={800}
          customFen={fen}
          localGame={game}
          interactive={state.kind === 'mine'}
          onMove={onMove}
          boardOrientation={side === 'w' ? 'white' : 'black'}
          customArrows={arrow ? [[arrow[0], arrow[1], ARROW]] : []}
          lastMove={last ?? null}
        />
      </div>
      <div className="stage-foot flex flex-col gap-4">
        <div className="flex flex-wrap gap-2">
          {state.kind === 'over' && state.outcome.won ? (
            next
          ) : state.kind === 'slipped' || state.kind === 'over' ? (
            <>
              <Button className={wide} onClick={takeBack}>
                <Undo2 className="mr-2 h-4 w-4" />
                Take it back
              </Button>
              <Button variant="outline" className={wide} onClick={() => void showMove(takeBack())}>
                <Lightbulb className="mr-2 h-4 w-4" />
                Show a better move
              </Button>
            </>
          ) : (
            <>
              <Button
                className={`${wide} bg-signal text-ink hover:bg-signal/85`}
                disabled={state.kind !== 'mine' || Boolean(arrow)}
                onClick={() => (planShown ? void showMove(fen) : setPlanShown(true))}
              >
                <Lightbulb className="mr-2 h-4 w-4" />
                {planShown ? 'Show move' : 'Remind me of the plan'}
              </Button>
              <Button variant="outline" className={wide} onClick={onRestart} disabled={played.length === 0}>
                <RotateCcw className="mr-2 h-4 w-4" />
                Restart
              </Button>
            </>
          )}
        </div>
        {noEngine && (
          <p className="text-sm text-muted-foreground">
            The full engine didn’t load, so the trainer can’t check each move. You can still play the position out.
          </p>
        )}
        <p className="max-h-24 min-h-[3rem] overflow-y-auto font-mono text-sm leading-6 text-muted-foreground" aria-label="Moves so far">
          {played.length === 0 ? 'Moves appear here.' : numberedFrom(side === 'w' ? 0 : 1, played)}
        </p>
        {children}
      </div>
    </div>
  );
}
