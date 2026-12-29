import React from 'react';
import { cn } from '@/lib/utils';

export type PlateTone = 'neutral' | 'active' | 'win' | 'right' | 'wrong';

const TONES: Record<PlateTone, string> = {
  neutral: 'bg-flood text-white',
  active: 'bg-flood text-white',
  win: 'bg-signal text-ink',
  right: 'bg-green-700 text-white',
  wrong: 'bg-red-600 text-white',
};

interface StatusPlateProps {
  /** Small line above the status; pass a heading element to title the page section. */
  label?: React.ReactNode;
  title: string;
  detail?: React.ReactNode;
  /** Controls or readouts on the right (a clock, a button). */
  action?: React.ReactNode;
  tone?: PlateTone;
  /** Cut a long title instead of wrapping it, so the board below doesn't move between turns. */
  oneLine?: boolean;
  className?: string;
}

/** The flat colour plate beside a board that says what is happening right now. */
export function StatusPlate({
  label,
  title,
  detail,
  action,
  tone = 'neutral',
  oneLine = false,
  className,
}: StatusPlateProps) {
  return (
    <div
      className={cn(
        'relative flex items-center justify-between gap-4 overflow-hidden rounded-md px-4 py-3 transition-colors duration-200 lg:px-5 lg:py-5',
        TONES[tone],
        className
      )}
    >
      {tone === 'active' && <span aria-hidden className="absolute inset-y-0 left-0 w-1.5 bg-signal" />}
      <div className="min-w-0">
        {label && <div className="text-sm opacity-90">{label}</div>}
        <div aria-live="polite">
          <p
            className={cn(
              'font-display text-2xl font-extrabold leading-tight tracking-tight lg:text-[2rem]',
              oneLine && 'truncate'
            )}
          >
            {title}
          </p>
          {detail && <p className="mt-0.5 text-sm opacity-90 lg:mt-1">{detail}</p>}
        </div>
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
