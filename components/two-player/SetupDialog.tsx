'use client';

import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import {
  cleanSetup,
  DEFAULT_SETUP,
  MAX_INCREMENT,
  MAX_MINUTES,
  MAX_NAME,
  timeLabel,
  type Seating,
  type Setup,
  type TimeControl,
} from '@/lib/two-player/game';
import { cn } from '@/lib/utils';

const TIMES: { time: TimeControl | null; note: string }[] = [
  { time: { minutes: 3, increment: 2 }, note: 'Fast' },
  { time: { minutes: 5, increment: 0 }, note: 'Blitz' },
  { time: { minutes: 10, increment: 0 }, note: 'Common' },
  { time: { minutes: 15, increment: 10 }, note: 'Relaxed' },
  { time: { minutes: 30, increment: 0 }, note: 'Long' },
  { time: null, note: 'No hurry' },
];

const SEATS: { seating: Seating; label: string; note: string }[] = [
  { seating: 'beside', label: 'Side by side', note: 'The board stays as it is.' },
  { seating: 'pass', label: 'Passing it over', note: 'The board turns to whoever moves.' },
  { seating: 'across', label: 'Face to face', note: 'Lay it flat. The far side’s pieces and clock are turned round.' },
];

const inputClass =
  'h-11 w-full rounded-md border border-input bg-background px-3 text-base focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring';

const choiceClass = (selected: boolean) =>
  cn(
    'rounded-md border px-3 py-2 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2',
    selected ? 'border-flood bg-flood text-white' : 'border-border bg-card hover:bg-accent'
  );

interface Props {
  open: boolean;
  setup: Setup;
  /** A game is under way, so starting another one ends it. */
  inProgress: boolean;
  onStart: (setup: Setup) => void;
  onClose: () => void;
}

export function SetupDialog({ open, onClose, ...form }: Props) {
  return (
    <Dialog open={open} onOpenChange={(next) => !next && onClose()}>
      <DialogContent className="max-w-md">
        <DialogHeader className="text-left">
          <DialogTitle className="text-2xl font-extrabold">New game</DialogTitle>
          <DialogDescription>
            {form.inProgress ? 'Starting one ends the game on the board.' : 'Two players, one device.'}
          </DialogDescription>
        </DialogHeader>
        {/* Mounted anew each time it opens, so it starts from the current settings. */}
        <SetupForm {...form} />
      </DialogContent>
    </Dialog>
  );
}

function SetupForm({ setup, onStart }: Pick<Props, 'setup' | 'inProgress' | 'onStart'>) {
  // The piece colours are only placeholders; nobody should have to delete them.
  const own = (color: 'w' | 'b') => (setup.names[color] === DEFAULT_SETUP.names[color] ? '' : setup.names[color]);
  const [names, setNames] = useState({ w: own('w'), b: own('b') });
  const [seating, setSeating] = useState(setup.seating);
  const [time, setTime] = useState(setup.time);
  const [custom, setCustom] = useState(!TIMES.some((t) => timeLabel(t.time) === timeLabel(setup.time)));
  const [minutes, setMinutes] = useState(String(setup.time?.minutes ?? 10));
  const [increment, setIncrement] = useState(String(setup.time?.increment ?? 0));

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    onStart(
      cleanSetup({
        names,
        seating,
        time: custom ? { minutes: Number(minutes), increment: Number(increment) } : time,
      })
    );
  };

  return (
    <form onSubmit={submit} className="space-y-5">
      <div className="grid grid-cols-2 gap-3">
        {(['w', 'b'] as const).map((color) => (
          <label key={color} className="space-y-1.5 text-sm font-medium">
            <span>{DEFAULT_SETUP.names[color]}</span>
            <input
              className={inputClass}
              value={names[color]}
              placeholder="Name"
              maxLength={MAX_NAME}
              autoComplete="off"
              onChange={(e) => setNames({ ...names, [color]: e.target.value })}
            />
          </label>
        ))}
      </div>

      <fieldset>
        <legend className="mb-1.5 text-sm font-medium">Time each</legend>
        <div className="grid grid-cols-3 gap-2">
          {TIMES.map(({ time: t, note }) => {
            const selected = !custom && timeLabel(t) === timeLabel(time);
            return (
              <button
                key={note}
                type="button"
                aria-pressed={selected}
                onClick={() => {
                  setTime(t);
                  setCustom(false);
                }}
                className={choiceClass(selected)}
              >
                <span className={cn('block font-semibold', t && 'font-mono')}>{timeLabel(t)}</span>
                <span className="block text-xs opacity-80">{note}</span>
              </button>
            );
          })}
        </div>
        <button
          type="button"
          aria-pressed={custom}
          onClick={() => setCustom(true)}
          className={cn(choiceClass(custom), 'mt-2 w-full text-sm font-semibold')}
        >
          Set your own
        </button>
        {custom && (
          <div className="mt-2 grid grid-cols-2 gap-3">
            <label className="space-y-1.5 text-sm">
              <span>Minutes</span>
              <input
                className={inputClass}
                type="number"
                inputMode="numeric"
                required
                min={1}
                max={MAX_MINUTES}
                value={minutes}
                onChange={(e) => setMinutes(e.target.value)}
              />
            </label>
            <label className="space-y-1.5 text-sm">
              <span>Seconds added per move</span>
              <input
                className={inputClass}
                type="number"
                inputMode="numeric"
                required
                min={0}
                max={MAX_INCREMENT}
                value={increment}
                onChange={(e) => setIncrement(e.target.value)}
              />
            </label>
          </div>
        )}
      </fieldset>

      <fieldset>
        <legend className="mb-1.5 text-sm font-medium">How are you sitting?</legend>
        <div className="grid gap-2">
          {SEATS.map(({ seating: s, label, note }) => (
            <button
              key={s}
              type="button"
              aria-pressed={seating === s}
              onClick={() => setSeating(s)}
              className={cn(choiceClass(seating === s), 'text-sm')}
            >
              <span className="font-semibold">{label}</span>
              <span className="block text-xs opacity-80">{note}</span>
            </button>
          ))}
        </div>
      </fieldset>

      <Button type="submit" size="lg" className="w-full">
        Start game
      </Button>
    </form>
  );
}
