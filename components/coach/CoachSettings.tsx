'use client';

import React from 'react';
import { Switch } from '@/components/ui/switch';
import { cn } from '@/lib/utils';
import { LEVELS, resolveCoach, type CoachLevel, type CoachStyle } from '@/lib/coach/settings';
import { useCoachStore } from '@/store/coach-store';
import { useUserStore } from '@/store/user-store';

const DEFAULT_RATING = 800;

/** The coach's level and style for this player. */
export function useCoach() {
  const level = useCoachStore((s) => s.level);
  const changes = useCoachStore((s) => s.changes);
  const rating = useUserStore((s) => s.user?.stats.estimatedElo ?? DEFAULT_RATING);
  return React.useMemo(() => ({ ...resolveCoach({ level, changes }, rating), rating }), [level, changes, rating]);
}

function Choice<T extends string>({
  label,
  help,
  value,
  options,
  onChange,
}: {
  label: string;
  help?: string;
  value: T;
  options: { value: T; label: string }[];
  onChange: (value: T) => void;
}) {
  const id = React.useId();
  return (
    <div role="group" aria-labelledby={id} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 py-2.5">
      <div className="min-w-0">
        <p id={id} className="text-sm font-medium">
          {label}
        </p>
        {help && <p className="text-xs text-muted-foreground">{help}</p>}
      </div>
      <div className="flex flex-wrap gap-1">
        {options.map((o) => (
          <button
            key={o.value}
            type="button"
            aria-pressed={o.value === value}
            onClick={() => onChange(o.value)}
            className={cn(
              'min-h-[36px] rounded-sm border px-3 text-sm transition-colors',
              o.value === value ? 'border-flood bg-flood font-semibold text-white' : 'border-border hover:bg-muted'
            )}
          >
            {o.label}
          </button>
        ))}
      </div>
    </div>
  );
}

function Toggle({ label, help, checked, onChange }: { label: string; help: string; checked: boolean; onChange: (on: boolean) => void }) {
  return (
    <div className="flex items-center justify-between gap-4 py-2.5">
      <div className="min-w-0">
        <p className="text-sm font-medium">{label}</p>
        <p className="text-xs text-muted-foreground">{help}</p>
      </div>
      <Switch checked={checked} onCheckedChange={onChange} aria-label={label} />
    </div>
  );
}

/** Who the coach is talking to, and how. */
export function CoachSettings() {
  const { level: chosen, changes, setLevel, change } = useCoachStore();
  const { level, style, rating } = useCoach();
  const set = <K extends keyof CoachStyle>(key: K) => (value: CoachStyle[K]) => change({ [key]: value } as Partial<CoachStyle>);
  const custom = Object.keys(changes).length > 0;

  const levels: { value: CoachLevel | 'auto'; name: string; about: string }[] = [
    { value: 'auto', name: 'Match my rating', about: `Now ${rating}, so: ${LEVELS[resolveCoach({ level: 'auto', changes: {} }, rating).level].name.toLowerCase()}.` },
    ...(Object.keys(LEVELS) as CoachLevel[]).map((value) => ({ value, name: LEVELS[value].name, about: LEVELS[value].about })),
  ];

  return (
    <div className="space-y-4">
      <fieldset>
        <legend className="mb-2 text-sm font-medium">Explain things for</legend>
        <div className="divide-y divide-border overflow-hidden rounded-md border border-border">
          {levels.map((l) => (
            <label
              key={l.value}
              className={cn('flex cursor-pointer items-start gap-3 px-3 py-2.5 transition-colors', chosen === l.value ? 'bg-primary-100 dark:bg-primary-900/40' : 'hover:bg-muted/60')}
            >
              <input
                type="radio"
                name="coach-level"
                className="mt-1 accent-[hsl(var(--primary))]"
                checked={chosen === l.value}
                onChange={() => setLevel(l.value)}
              />
              <span className="min-w-0">
                <span className="block text-sm font-medium">{l.name}</span>
                <span className="block text-xs text-muted-foreground">{l.about}</span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <div>
        <div className="flex items-center justify-between gap-2">
          <p className="text-sm font-medium">Fine-tune</p>
          {custom && (
            <button type="button" onClick={() => setLevel(chosen)} className="min-h-[32px] text-xs font-medium underline underline-offset-4">
              Back to the {LEVELS[level].name.toLowerCase()} settings
            </button>
          )}
        </div>
        <div className="divide-y divide-border">
          <Choice
            label="Stop at"
            help="The smallest slip worth explaining."
            value={style.from}
            onChange={set('from')}
            options={[
              { value: 'blunder', label: 'Blunders' },
              { value: 'mistake', label: 'Mistakes' },
              { value: 'inaccuracy', label: 'Every slip' },
            ]}
          />
          <Choice
            label="Write moves as"
            value={style.moves}
            onChange={set('moves')}
            options={[
              { value: 'words', label: 'knight to f3' },
              { value: 'notation', label: 'Nf3' },
            ]}
          />
          <Choice
            label="Explanations"
            value={style.length}
            onChange={set('length')}
            options={[
              { value: 'short', label: 'Short' },
              { value: 'full', label: 'Detailed' },
            ]}
          />
          <Choice
            label="Tone"
            value={style.tone}
            onChange={set('tone')}
            options={[
              { value: 'encouraging', label: 'Encouraging' },
              { value: 'direct', label: 'Direct' },
            ]}
          />
          <Choice
            label="Whose moves"
            help="Stop at your own slips, or your opponent's too."
            value={style.sides}
            onChange={set('sides')}
            options={[
              { value: 'mine', label: 'Mine' },
              { value: 'both', label: 'Both sides' },
            ]}
          />
          <Toggle label="Let me find it first" help="Try the better move on the board before the coach shows it." checked={style.guess} onChange={set('guess')} />
          <Toggle label="Explain chess terms" help="Says what a fork or a pin is, where it comes up." checked={style.terms} onChange={set('terms')} />
          <Toggle label="Show the moves" help="Writes out the line that proves the point." checked={style.lines} onChange={set('lines')} />
          <Toggle label="Engine scores" help="+1.0 means White is ahead by about a pawn." checked={style.numbers} onChange={set('numbers')} />
          <Toggle label="Comment on good moves" help="Says what your good moves achieve." checked={style.praise} onChange={set('praise')} />
        </div>
      </div>
    </div>
  );
}
