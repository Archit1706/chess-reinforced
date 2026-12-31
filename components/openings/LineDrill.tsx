'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Chess, type PieceSymbol, type Square } from 'chess.js';
import { Eye, Lightbulb, RotateCcw, Undo2 } from 'lucide-react';
import { ChessBoard, StatusPlate } from '@/components/chess';
import type { PlateTone } from '@/components/chess/StatusPlate';
import { Button } from '@/components/ui/button';
import { numbered, numberedFrom, type TrainerLine } from '@/lib/openings/types';
import { askStockfish, judge, type Verdict } from '@/lib/openings/verdict';
import { playSound } from '@/lib/sound';

export type Phase = 'learn' | 'test';

const START = new Chess().fen();
const REPLY_MS = 550;
/** Between moves when showing why a move is wrong: time to see each one. */
const SHOW_MS = 1000;
/** Matches the engine arrow and hint colours elsewhere. */
const ARROW = 'rgba(255, 170, 0, 0.9)';
const LAST_MOVE = { background: 'rgba(255, 201, 60, 0.55)' };

interface Miss {
  san: string;
  /** Null when there is no engine to ask. */
  verdict: Verdict | null | 'checking';
}

/** What to say about a slip. Titles stay short: a longer plate would push the board down on a phone. */
function explain({ san, verdict }: Miss): { title: string; detail: string; tone: PlateTone } {
  if (verdict === 'checking') return { title: `Not ${san} here`, detail: 'Checking your move…', tone: 'wrong' };
  if (!verdict) {
    return { title: `Not ${san} here`, detail: 'It may be playable, but this line has another move.', tone: 'wrong' };
  }
  if (verdict.kind === 'fine') {
    return { title: `${san} is fine too`, detail: 'A good move, but this line has another one.', tone: 'neutral' };
  }
  if (verdict.kind === 'weaker') {
    return { title: `${san} is weaker`, detail: 'It doesn’t lose anything, but this line has a better move.', tone: 'wrong' };
  }
  const reply = verdict.line[1];
  const problem = reply ? `The problem is ${reply.san}.` : 'This line has a much better move.';
  if (verdict.allowsMate) return { title: `${san} allows checkmate`, detail: problem, tone: 'wrong' };
  const detail = verdict.loses ? `It loses ${verdict.loses}. ${problem}` : problem;
  return { title: `${san} is a mistake`, detail, tone: 'wrong' };
}

interface Props {
  line: TrainerLine;
  side: 'w' | 'b';
  phase: Phase;
  /** The reader has tried a move. */
  onStarted: () => void;
  /** Called once when the last move is played. `clean` means no slip and no hint. */
  onFinished: (clean: boolean) => void;
  onRestart: () => void;
  /** The line was learned before and is only being refreshed. */
  repeat?: boolean;
  /** Buttons for what comes next, shown when the line is finished. */
  next: React.ReactNode;
  children: React.ReactNode;
}

/** One pass through one line. The parent remounts it (by `key`) to start again. */
export function LineDrill({ line, side, phase, onStarted, onFinished, onRestart, repeat = false, next, children }: Props) {
  const [ply, setPly] = useState(0);
  const [missed, setMissed] = useState<Miss | null>(null);
  const [misses, setMisses] = useState(0);
  const [hinted, setHinted] = useState(false);
  /** Move of the verdict's line on the board, while showing why a move is wrong. */
  const [showing, setShowing] = useState<number | null>(null);
  const clean = useRef(true);
  /** Which slip the engine is looking at, so a late answer about an earlier one is dropped. */
  const asked = useRef(0);
  useEffect(() => () => void asked.current++, []);

  const { moves } = line;
  const finished = ply >= moves.length;
  const myTurn = !finished && ply % 2 === (side === 'w' ? 0 : 1);
  const last = ply > 0 ? moves[ply - 1] : null;
  const wanted = myTurn ? moves[ply] : null;
  const verdict = missed && missed.verdict !== 'checking' ? missed.verdict : null;
  const shownMove = showing !== null && verdict ? verdict.line[showing] : null;
  const onBoard = shownMove ?? last;
  const game = useMemo(() => new Chess(onBoard?.fen ?? START), [onBoard]);

  const play = useCallback(() => {
    playSound(moves[ply].san.includes('x') ? 'capture' : 'move');
    setPly(ply + 1);
    asked.current++;
    setMissed(null);
    setShowing(null);
    setMisses(0);
    setHinted(false);
  }, [moves, ply]);

  useEffect(() => {
    if (finished || myTurn) return;
    const timer = setTimeout(play, REPLY_MS);
    return () => clearTimeout(timer);
  }, [finished, myTurn, play]);

  useEffect(() => {
    if (showing === null || !verdict || showing >= verdict.line.length - 1) return;
    const timer = setTimeout(() => {
      playSound(verdict.line[showing + 1].san.includes('x') ? 'capture' : 'move');
      setShowing(showing + 1);
    }, SHOW_MS);
    return () => clearTimeout(timer);
  }, [showing, verdict]);

  const check = async (san: string, move: { from: Square; to: Square; promotion?: PieceSymbol }) => {
    const id = ++asked.current;
    setMissed({ san, verdict: 'checking' });
    const answer = await judge(
      { since: moves[ply - 2]?.fen ?? START, fen: last?.fen ?? START, move, bookFen: moves[ply].fen },
      (fen) => (asked.current === id ? askStockfish(fen) : Promise.resolve(null))
    ).catch(() => null);
    if (asked.current === id) setMissed({ san, verdict: answer });
  };

  const onMove = (from: Square, to: Square, promotion?: PieceSymbol): boolean => {
    if (!wanted) return false;
    onStarted();
    if (from === wanted.from && to === wanted.to) {
      play();
      if (ply === moves.length - 1) {
        playSound('success');
        onFinished(clean.current);
      }
      return true;
    }
    try {
      const move = { from, to, promotion: promotion ?? 'q' };
      const other = new Chess(game.fen()).move(move);
      playSound('error');
      if (phase === 'test') clean.current = false;
      void check(other.san, move);
      setMisses(misses + 1);
    } catch {
      /* not a legal move: nothing to say about it */
    }
    return false;
  };

  const shown = phase === 'learn' || hinted || misses >= 2;
  const plate = (): { title: string; detail: string; tone: PlateTone } => {
    if (finished) {
      return phase === 'learn'
        ? { title: 'Now from memory', detail: 'Same moves, without the arrows.', tone: 'win' }
        : clean.current
          ? { title: repeat ? 'Still got it!' : 'Line learned!', detail: line.plan, tone: 'right' }
          : { title: 'Nearly there', detail: repeat ? 'You needed some help, so it stays on the list.' : 'You needed some help. Go through it once more.', tone: 'win' };
    }
    if (!wanted) return { title: 'Watch the reply', detail: last?.note ?? 'Your opponent is moving.', tone: 'neutral' };
    if (missed) {
      const why = explain(missed);
      if (shownMove && verdict) {
        return { ...why, detail: numberedFrom(ply, verdict.line.slice(0, (showing ?? 0) + 1)) };
      }
      if (!shown) return why;
      const loss = verdict?.loses ? `It loses ${verdict.loses}. ` : '';
      // The reason for the right move is read again once it is played.
      return { ...why, detail: `${loss}This line plays ${wanted.san}.${loss ? '' : ` ${wanted.note ?? ''}`}` };
    }
    if (shown) return { title: `Play ${wanted.san}`, detail: wanted.note ?? '', tone: 'active' };
    return { title: 'Your move', detail: last ? `They played ${last.san}. What now?` : 'How does this opening start?', tone: 'active' };
  };

  return (
    <div className="board-stage">
      <StatusPlate
        className="stage-head min-h-[7.75rem] lg:min-h-[9.5rem]"
        label={`${line.name}, ${phase === 'learn' ? 'learning' : 'from memory'}`}
        action={
          <span className="font-mono text-sm">
            {Math.ceil(ply / 2)}/{Math.ceil(moves.length / 2)}
          </span>
        }
        {...plate()}
      />
      <div className="stage-board">
        <ChessBoard
          boardWidth={800}
          customFen={onBoard?.fen ?? START}
          localGame={game}
          interactive={myTurn && !shownMove}
          onMove={onMove}
          boardOrientation={side === 'w' ? 'white' : 'black'}
          customArrows={wanted && shown && !shownMove ? [[wanted.from, wanted.to, ARROW]] : []}
          customSquareStyles={onBoard ? { [onBoard.from]: LAST_MOVE, [onBoard.to]: LAST_MOVE } : {}}
        />
      </div>
      <div className="stage-foot flex flex-col gap-4">
        <div className="flex flex-wrap gap-2">
          {finished ? (
            next
          ) : shownMove ? (
            <Button className="h-11 flex-1 px-2" onClick={() => setShowing(null)}>
              <Undo2 className="mr-2 h-4 w-4" />
              Back to the line
            </Button>
          ) : (
            <>
              {verdict && verdict.kind !== 'fine' && verdict.line.length > 1 && (
                <Button className="h-11 flex-1 px-2" onClick={() => setShowing(0)}>
                  <Eye className="mr-2 h-4 w-4" />
                  See why
                </Button>
              )}
              {phase === 'test' && (
                <Button
                  className="h-11 flex-1 bg-signal px-2 text-ink hover:bg-signal/85"
                  disabled={!myTurn || shown}
                  onClick={() => {
                    clean.current = false;
                    setHinted(true);
                  }}
                >
                  <Lightbulb className="mr-2 h-4 w-4" />
                  Show move
                </Button>
              )}
              <Button variant="outline" className="h-11 flex-1 px-2" onClick={onRestart} disabled={ply === 0}>
                <RotateCcw className="mr-2 h-4 w-4" />
                Restart
              </Button>
            </>
          )}
        </div>
        <p className="min-h-[3rem] font-mono text-sm leading-6 text-muted-foreground" aria-label="Moves so far">
          {ply === 0 ? 'Moves appear here.' : numbered(moves.slice(0, ply)).join(' ')}
        </p>
        {children}
      </div>
    </div>
  );
}
