import React from 'react';
import type { Move } from 'chess.js';
import { capturedBy } from '@/lib/captured';
import { cn } from '@/lib/utils';

// Solid glyphs; the variation selector stops phones drawing the pawn as an emoji.
const GLYPH: Record<string, string> = { p: '♟', n: '♞', b: '♝', r: '♜', q: '♛' };

interface PlayerStripProps {
  color: 'w' | 'b';
  name: string;
  rating?: number;
  /** The glyph beside the name; a king unless given. */
  piece?: string;
  /** Moves up to the position on the board. */
  moves: Move[];
  /** Points this side is ahead by; shown only when positive. */
  lead: number;
  active: boolean;
  className?: string;
  /** Extra content on the right, e.g. the opponent's speech bubble. */
  children?: React.ReactNode;
  /** Always shown in full on the right (a clock); a long name is cut instead. */
  clock?: React.ReactNode;
}

/** One player's edge of the board: name, captured pieces and material lead. */
export function PlayerStrip({ color, name, rating, piece = '♚', moves, lead, active, className, children, clock }: PlayerStripProps) {
  const captured = capturedBy(moves, color);
  return (
    <div className={cn('flex h-14 items-center gap-3', className)}>
      <div
        aria-hidden
        className={cn(
          'flex h-10 w-10 shrink-0 items-center justify-center rounded-md border-2 text-2xl leading-none transition-colors',
          color === 'w' ? 'bg-white text-ink' : 'bg-ink text-white',
          active ? 'border-signal' : 'border-border'
        )}
      >
        {piece}
        {'\uFE0E'}
      </div>
      <div className={clock ? 'min-w-0 flex-1 overflow-hidden' : 'shrink-0'}>
        <p className="flex items-baseline gap-1.5 text-sm font-semibold leading-tight">
          <span className="truncate">{name}</span>
          {rating && (
            <span className="font-mono text-xs font-normal text-muted-foreground">{rating}</span>
          )}
        </p>
        <div className="flex h-5 items-center empty:hidden text-base leading-none text-muted-foreground">
          {captured.map(({ piece, count }) => (
            <span key={piece} aria-hidden className="mr-1 flex">
              {Array.from({ length: count }, (_, i) => (
                <span key={i} className={i > 0 ? '-ml-2' : undefined}>
                  {GLYPH[piece]}
                  {'\uFE0E'}
                </span>
              ))}
            </span>
          ))}
          {lead > 0 && (
            <span className="font-mono text-xs font-semibold text-foreground">
              +{lead}
              <span className="sr-only"> points of material ahead</span>
            </span>
          )}
        </div>
      </div>
      {clock && <div className="shrink-0">{clock}</div>}
      {children && <div className="ml-auto flex min-w-0 justify-end">{children}</div>}
    </div>
  );
}
