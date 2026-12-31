'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { Trophy } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { fetchGames } from '@/lib/games/client';
import { LEVELS } from '@/lib/opponents/levels';
import { bestWins, findOpponent, OPPONENTS, type OpponentId } from '@/lib/opponents/cast';
import { cn } from '@/lib/utils';

export type Side = 'w' | 'b' | 'random';

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  opponent: OpponentId;
  elo: number;
  onStart: (choice: { opponent: OpponentId; elo: number; side: Side }) => void;
}

const SIDES = [
  { side: 'w', label: 'White', swatch: 'bg-white text-ink' },
  { side: 'random', label: 'Random', swatch: 'bg-[linear-gradient(135deg,#fff_50%,#10163a_50%)] text-transparent' },
  { side: 'b', label: 'Black', swatch: 'bg-ink text-white' },
] as const;

/** Opponent, level and side. Nothing changes in the current game until a side is chosen. */
export function NewGameDialog({ open, onOpenChange, opponent, elo, onStart }: Props) {
  const [chosen, setChosen] = useState(opponent);
  const [level, setLevel] = useState(elo);
  const [wins, setWins] = useState<ReturnType<typeof bestWins>>({});
  const list = useRef<HTMLDivElement>(null);

  // Start from the current choice each time, and see who has been beaten since.
  useEffect(() => {
    if (!open) return;
    setChosen(opponent);
    setLevel(elo);
    let active = true;
    void fetchGames().then((r) => {
      if (active && r.status === 'ok') setWins(bestWins(r.data));
    });
    return () => {
      active = false;
    };
  }, [open, opponent, elo]);

  /** Arrow keys move through a radio group. */
  const onKeyDown = (e: React.KeyboardEvent) => {
    const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
    if (!step) return;
    e.preventDefault();
    const at = OPPONENTS.findIndex((o) => o.id === chosen);
    const next = (at + step + OPPONENTS.length) % OPPONENTS.length;
    setChosen(OPPONENTS[next].id);
    list.current?.querySelectorAll<HTMLElement>('[role=radio]')[next]?.focus();
  };

  const shown = findOpponent(chosen);
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[94dvh] max-w-lg gap-3 overflow-y-auto">
        <DialogHeader className="text-left">
          <DialogTitle className="text-2xl font-extrabold">New game</DialogTitle>
          <DialogDescription>Pick an opponent and a level, then a side to start.</DialogDescription>
        </DialogHeader>

        <div
          ref={list}
          role="radiogroup"
          aria-label="Opponent"
          onKeyDown={onKeyDown}
          className="overflow-hidden rounded-md border border-border"
        >
          {OPPONENTS.map((o) => {
            const selected = o.id === chosen;
            const won = wins[o.id];
            return (
              <button
                key={o.id}
                type="button"
                role="radio"
                aria-checked={selected}
                tabIndex={selected ? 0 : -1}
                onClick={() => setChosen(o.id)}
                className={cn(
                  'flex h-11 w-full items-center gap-3 border-b border-border px-3 text-left text-sm transition-colors last:border-b-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring',
                  selected ? 'bg-flood text-white focus-visible:ring-signal' : 'bg-card hover:bg-accent'
                )}
              >
                <span aria-hidden className="w-6 shrink-0 text-center text-2xl leading-none">
                  {o.piece}
                  {'\uFE0E'}
                </span>
                <span className="shrink-0 font-semibold">{o.name}</span>
                <span className={cn('min-w-0 truncate', selected ? 'opacity-90' : 'text-muted-foreground')}>
                  {o.style}
                </span>
                {won && (
                  <span className="ml-auto flex shrink-0 items-center gap-1 font-mono text-xs">
                    <Trophy aria-hidden className="h-3.5 w-3.5" />
                    <span className="sr-only">Beaten at </span>
                    {won}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <p className="min-h-[7.5rem] text-sm leading-relaxed sm:min-h-[5.75rem]" aria-live="polite">
          {shown.about} <span className="font-semibold">To win:</span> {shown.beatIt}{' '}
          <Link
            href={shown.learn.href}
            className="font-medium text-primary-600 underline underline-offset-4 dark:text-primary-300"
          >
            {shown.learn.label}
          </Link>
        </p>

        <div className="flex items-center gap-3">
          <span className="text-sm font-semibold">Level</span>
          <Select value={level.toString()} onValueChange={(v) => setLevel(parseInt(v))}>
            <SelectTrigger aria-label="Level" className="h-11">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {LEVELS.map((l) => (
                <SelectItem key={l.elo} value={l.elo.toString()}>
                  {l.name} <span className="font-mono text-xs text-muted-foreground">{l.elo}</span>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="grid grid-cols-3 gap-2">
          {SIDES.map(({ side, label, swatch }) => (
            <Button
              key={side}
              variant="outline"
              onClick={() => onStart({ opponent: chosen, elo: level, side })}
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
  );
}
