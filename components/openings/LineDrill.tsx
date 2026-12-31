'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Chess, type PieceSymbol, type Square } from 'chess.js';
import { Lightbulb, RotateCcw } from 'lucide-react';
import { ChessBoard, StatusPlate } from '@/components/chess';
import type { PlateTone } from '@/components/chess/StatusPlate';
import { Button } from '@/components/ui/button';
import { numbered, type TrainerLine } from '@/lib/openings/types';
import { playSound } from '@/lib/sound';

export type Phase = 'learn' | 'test';

const START = new Chess().fen();
const REPLY_MS = 550;
/** Matches the engine arrow and hint colours elsewhere. */
const ARROW = 'rgba(255, 170, 0, 0.9)';
const LAST_MOVE = { background: 'rgba(255, 201, 60, 0.55)' };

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
  const [missed, setMissed] = useState<string | null>(null);
  const [misses, setMisses] = useState(0);
  const [hinted, setHinted] = useState(false);
  const clean = useRef(true);

  const { moves } = line;
  const finished = ply >= moves.length;
  const myTurn = !finished && ply % 2 === (side === 'w' ? 0 : 1);
  const last = ply > 0 ? moves[ply - 1] : null;
  const wanted = myTurn ? moves[ply] : null;
  const game = useMemo(() => new Chess(last?.fen ?? START), [last]);

  const play = useCallback(() => {
    playSound(moves[ply].san.includes('x') ? 'capture' : 'move');
    setPly(ply + 1);
    setMissed(null);
    setMisses(0);
    setHinted(false);
  }, [moves, ply]);

  useEffect(() => {
    if (finished || myTurn) return;
    const timer = setTimeout(play, REPLY_MS);
    return () => clearTimeout(timer);
  }, [finished, myTurn, play]);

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
      const other = new Chess(game.fen()).move({ from, to, promotion: promotion ?? 'q' });
      playSound('error');
      if (phase === 'test') clean.current = false;
      setMissed(other.san);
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
      return {
        title: `Not ${missed} here`,
        detail: shown ? `This line plays ${wanted.san}. ${wanted.note ?? ''}` : 'It may be playable, but this line has another move.',
        tone: 'wrong',
      };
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
          customFen={last?.fen ?? START}
          localGame={game}
          interactive={myTurn}
          onMove={onMove}
          boardOrientation={side === 'w' ? 'white' : 'black'}
          customArrows={wanted && shown ? [[wanted.from, wanted.to, ARROW]] : []}
          customSquareStyles={last ? { [last.from]: LAST_MOVE, [last.to]: LAST_MOVE } : {}}
        />
      </div>
      <div className="stage-foot flex flex-col gap-4">
        <div className="flex flex-wrap gap-2">
          {finished ? (
            next
          ) : (
            <>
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
