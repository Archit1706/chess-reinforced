'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { Chess, type PieceSymbol, type Square } from 'chess.js';
import { Play, RotateCcw, Square as Stop, Trophy } from 'lucide-react';
import { ChessBoard, StatusPlate } from '@/components/chess';
import type { PlateTone } from '@/components/chess/StatusPlate';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { authSettled } from '@/lib/auth-settled';
import {
  advance,
  answeredBy,
  buildCards,
  cardsFor,
  readBest,
  saveBest,
  shuffle,
  summary,
  toReview,
  type Answer,
  type Card,
} from '@/lib/openings/timed';
import { lineId } from '@/lib/openings/replay';
import { ownLines } from '@/lib/openings/own';
import { linePath } from '@/lib/openings/types';
import { playSound } from '@/lib/sound';
import { cn } from '@/lib/utils';
import { useOpeningStore } from '@/store/opening-store';
import { useOwnOpeningsStore } from '@/store/own-openings-store';
import { useUserStore } from '@/store/user-store';

const TIMES = [
  { seconds: 60, label: '1 minute' },
  { seconds: 180, label: '3 minutes' },
];
/** The right move stays on the board this long before the next position. */
const RIGHT_MS = 250;
/** Long enough to see the arrow. The clock keeps running, which is the price of a miss. */
const WRONG_MS = 1600;
const ARROW = 'rgba(255, 170, 0, 0.9)';
const startGame = new Chess();

export interface DrillOpening {
  slug: string;
  name: string;
  lines: string[];
}

/** Counts down while the page is visible. On its own, so a tick doesn't redraw the board. */
function Countdown({ seconds, onEnd }: { seconds: number; onEnd: () => void }) {
  const [left, setLeft] = useState(seconds);
  const end = useRef(onEnd);
  useEffect(() => {
    end.current = onEnd;
  });

  useEffect(() => {
    let ms = seconds * 1000;
    let last = performance.now();
    const timer = setInterval(() => {
      const now = performance.now();
      // At most a second per tick: a device that was asleep hasn't used up the round.
      if (!document.hidden) ms -= Math.min(now - last, 1000);
      last = now;
      setLeft(Math.max(0, Math.ceil(ms / 1000)));
      if (ms > 0) return;
      clearInterval(timer);
      end.current();
    }, 100);
    return () => clearInterval(timer);
  }, [seconds]);

  return (
    <span
      role="timer"
      aria-label="Time left"
      className={cn('px-1.5 font-mono text-3xl font-semibold tabular-nums', left <= 10 && 'bg-signal text-ink')}
    >
      {Math.floor(left / 60)}:{String(left % 60).padStart(2, '0')}
    </span>
  );
}

interface Round {
  pool: Card[];
  queue: Card[];
  answers: Answer[];
  /** The answer being shown, before the next position. */
  shown: Answer | null;
  over: boolean;
  /** The best before this round. */
  best: number;
}

/** Which lines to ask, how long, and one round after another. */
export function TimedDrill({ cards: siteCards, openings: siteOpenings }: { cards: Card[]; openings: DrillOpening[] }) {
  const { openings: own, refresh: refreshOwn } = useOwnOpeningsStore();
  const cards = useMemo(() => [...buildCards(own.flatMap(ownLines)), ...siteCards], [own, siteCards]);
  const openings = useMemo(
    () => [...own.map((o) => ({ slug: o.slug, name: o.name, lines: o.lines.map((l) => lineId(o.slug, l.id)) })), ...siteOpenings],
    [own, siteOpenings]
  );
  const startSession = useUserStore((s) => s.startSession);
  const { progress, refresh, sync } = useOpeningStore();
  /** Null until chosen: then it is the reader's own lines, if there are any. */
  const [chosen, setChosen] = useState<string | null>(null);
  const [seconds, setSeconds] = useState(TIMES[0].seconds);
  const [round, setRound] = useState<Round | null>(null);
  const [n, setN] = useState(0);
  const [best, setBest] = useState(0);
  const askedAt = useRef(0);
  const stage = useRef<HTMLDivElement>(null);

  useEffect(() => {
    startSession();
    refresh();
    refreshOwn();
    void authSettled().then(() => sync());
    // Links such as /openings/timed?opening=scotch-game choose an opening.
    const asked = new URLSearchParams(window.location.search).get('opening');
    if (asked) setChosen(asked);
  }, [startSession, refresh, refreshOwn, sync]);

  const mine = useMemo(
    () => openings.flatMap((o) => o.lines).filter((id) => progress[id]),
    [openings, progress]
  );
  const usual = mine.length > 0 ? 'mine' : 'all';
  const poolId = chosen === 'all' || openings.some((o) => o.slug === chosen) ? chosen! : usual;
  useEffect(() => setBest(readBest(poolId, seconds)), [poolId, seconds, round?.over]);

  const card = round?.queue[0];
  const playing = Boolean(round && !round.over);
  const shown = round?.shown ?? null;

  useEffect(() => {
    if (!playing || !shown) return;
    const timer = setTimeout(
      () => {
        askedAt.current = performance.now();
        setRound((r) => r && { ...r, queue: advance(r.queue, r.pool, shown.right, Math.random), shown: null });
      },
      shown.right ? RIGHT_MS : WRONG_MS
    );
    return () => clearTimeout(timer);
  }, [playing, shown]);

  const start = () => {
    const ids = poolId === 'mine' ? mine : openings.filter((o) => poolId === 'all' || o.slug === poolId).flatMap((o) => o.lines);
    const pool = cardsFor(cards, ids);
    askedAt.current = performance.now();
    setN(n + 1);
    // On a small phone the button is so far down that the clock has scrolled away.
    stage.current?.firstElementChild?.scrollIntoView({ block: 'nearest' });
    setRound({ pool, queue: shuffle(pool, Math.random), answers: [], shown: null, over: false, best: readBest(poolId, seconds) });
  };

  const finish = () => {
    if (!round || round.over) return;
    saveBest(poolId, seconds, summary(round.answers).right);
    playSound('success');
    setRound({ ...round, over: true });
  };

  // The position asked, or the one after the right move while that is shown.
  const game = useMemo(() => {
    if (!card) return startGame;
    const g = new Chess(card.fen);
    if (shown?.right) g.move({ from: shown.card.from, to: shown.card.to, promotion: 'q' });
    return g;
  }, [card, shown]);

  const onMove = (from: Square, to: Square, promotion?: PieceSymbol): boolean => {
    if (!round || !card || !playing || shown) return false;
    const answered = answeredBy(round.pool, card, from, to);
    const right = Boolean(answered);
    let played: string;
    try {
      played = new Chess(card.fen).move({ from, to, promotion: promotion ?? 'q' }).san;
    } catch {
      return false; // not a legal move: a slip of the finger, not an answer
    }
    playSound(!right ? 'error' : card.san.includes('x') ? 'capture' : 'move');
    const answer: Answer = { card: answered ?? card, right, played, ms: performance.now() - askedAt.current };
    setRound({ ...round, answers: [...round.answers, answer], shown: answer });
    return right;
  };

  const result = summary(round?.answers ?? []);
  const plate = (): { title: string; detail: string; tone: PlateTone } => {
    if (!round || !card) {
      return { title: 'Beat the clock', detail: 'Play the right move in as many positions as you can.', tone: 'neutral' };
    }
    if (round.over) {
      const isBest = result.right > round.best;
      const pace = result.pace === null ? '' : ` ${result.pace.toFixed(1)} seconds a move.`;
      const missed = result.missed === 0 ? 'None missed.' : `${result.missed} missed.`;
      return {
        title: `${result.right} right`,
        detail: `${isBest ? 'Your best so far! ' : ''}${missed}${pace}`,
        tone: 'win',
      };
    }
    if (shown) {
      return shown.right
        ? { title: `${shown.card.san} is right`, detail: shown.card.opening, tone: 'right' }
        : { title: `Play ${card.san}`, detail: `That is this line’s move, not ${shown.played}.`, tone: 'wrong' };
    }
    return { title: `After ${card.last.san}`, detail: `${card.opening}. Your move.`, tone: 'active' };
  };

  const lastMove = !card ? null : shown?.right ? { from: shown.card.from, to: shown.card.to } : card.last;
  const review = round?.over ? toReview(round.answers) : [];

  return (
    <div ref={stage} className="board-stage">
      <StatusPlate
        className="stage-head scroll-mt-20 min-h-[7.75rem] lg:min-h-[9.5rem]"
        label={playing ? `${result.right} right` : undefined}
        action={playing && <Countdown key={n} seconds={seconds} onEnd={finish} />}
        {...plate()}
      />
      <div className="stage-board">
        <ChessBoard
          boardWidth={800}
          customFen={game.fen()}
          localGame={game}
          lastMove={lastMove}
          interactive={playing && !shown}
          animated={false}
          onMove={onMove}
          boardOrientation={card?.side === 'b' ? 'black' : 'white'}
          customArrows={card && shown && !shown.right ? [[card.from, card.to, ARROW]] : []}
        />
      </div>
      <div className="stage-foot flex flex-col gap-4">
        {playing ? (
          <Button variant="outline" className="h-11 w-full" onClick={finish}>
            <Stop className="mr-2 h-4 w-4" />
            Stop
          </Button>
        ) : (
          <>
            <Button className="h-11 w-full bg-signal text-ink hover:bg-signal/85" onClick={start}>
              {round ? <RotateCcw className="mr-2 h-4 w-4" /> : <Play className="mr-2 h-4 w-4" />}
              {round ? 'Go again' : 'Start'}
            </Button>
            <div className="grid grid-cols-[minmax(0,1fr)_8.5rem] gap-2">
              <Select value={poolId} onValueChange={setChosen}>
                <SelectTrigger aria-label="Which lines" className="h-11">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {mine.length > 0 && <SelectItem value="mine">Lines I’ve practiced ({mine.length})</SelectItem>}
                  <SelectItem value="all">All openings</SelectItem>
                  {openings.map((o) => (
                    <SelectItem key={o.slug} value={o.slug}>
                      {o.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select value={String(seconds)} onValueChange={(v) => setSeconds(Number(v))}>
                <SelectTrigger aria-label="How long" className="h-11">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {TIMES.map((t) => (
                    <SelectItem key={t.seconds} value={String(t.seconds)}>
                      {t.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <p className="flex items-center gap-2 text-sm text-muted-foreground">
              <Trophy aria-hidden className="h-4 w-4" />
              {best > 0 ? `Your best with these settings: ${best}` : 'No score with these settings yet.'}
            </p>
          </>
        )}
        {review.length > 0 && (
          <section>
            <h2 className="text-lg font-bold">Worth another look</h2>
            <ul className="mt-2 border-t-2 border-foreground">
              {review.map(({ card: c, right, played, ms }) => (
                <li key={`${c.opening}${c.fen}`} className="border-b border-border">
                  <Link href={linePath(c.lines[0])} className="group block px-2 py-2.5 transition-colors hover:bg-muted">
                    <span className="flex items-baseline justify-between gap-3">
                      <span className="font-semibold decoration-signal decoration-4 underline-offset-4 group-hover:underline">
                        {c.opening}
                      </span>
                      <span className="shrink-0 font-mono text-sm font-semibold">
                        {Math.floor(c.ply / 2) + 1}
                        {c.side === 'w' ? '.' : '...'}
                        {c.san}
                      </span>
                    </span>
                    <span className="mt-0.5 block text-sm text-muted-foreground">
                      {right ? `Right, after ${Math.round(ms / 1000)} seconds.` : `You played ${played}.`} {c.note}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </div>
  );
}
