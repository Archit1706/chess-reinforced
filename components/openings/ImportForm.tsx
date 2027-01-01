'use client';

import { useDeferredValue, useId, useMemo, useRef, useState } from 'react';
import { FileUp } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { cleanOpening, MAX_NAME, newSlug, type OwnOpening } from '@/lib/openings/own';
import { guessSide, longest, MAX_LINE_MOVES, MAX_TEXT, PgnError, readPgn, toLines, toPgn, type PgnGame } from '@/lib/openings/pgn';
import { cn } from '@/lib/utils';
import { useOwnOpeningsStore } from '@/store/own-openings-store';

const EXAMPLE = `1. e4 e5 2. Nf3 Nc6 3. Bb5 {The Ruy Lopez: the bishop attacks the knight that guards e5.}
3... a6 (3... Nf6 4. O-O {Let Black take on e4. You win the pawn back.} Nxe4 5. d4) 
4. Ba4 {Keep the bishop and the pressure.} Nf6 5. O-O Be7 6. Re1 {Now e5 is really in danger.}`;

/** A whole game is longer than anyone wants to memorize. */
const LONG = 15;
const DEPTHS = [6, 8, 10, 12, 15, 20, MAX_LINE_MOVES];
const field =
  'w-full border border-input bg-background px-3 text-base focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring';

type Parsed = { games: PgnGame[]; skipped: number; error?: string };

function parse(text: string): Parsed {
  try {
    return readPgn(text);
  } catch (error) {
    if (error instanceof PgnError) return { games: [], skipped: 0, error: error.message };
    throw error;
  }
}

interface Props {
  /** To change; without it a new one is added. */
  opening?: OwnOpening;
  onSaved: (slug: string) => void;
  onCancel: () => void;
}

/** PGN in, lines out, with everything shown before it is saved. */
export function ImportForm({ opening, onSaved, onCancel }: Props) {
  const save = useOwnOpeningsStore((s) => s.save);
  const [text, setText] = useState(() => (opening ? toPgn(opening) : ''));
  /** Null while the reader leaves it to the file. */
  const [name, setName] = useState<string | null>(opening?.name ?? null);
  const [side, setSide] = useState<'w' | 'b' | null>(opening?.side ?? null);
  const [depth, setDepth] = useState<number | null>(opening ? MAX_LINE_MOVES : null);
  const [problem, setProblem] = useState('');
  const file = useRef<HTMLInputElement>(null);
  const id = useId();

  // Typing stays smooth while a long text is being read.
  const latest = useDeferredValue(text);
  const { games, skipped, error } = useMemo(() => parse(latest), [latest]);
  const moves = useMemo(() => longest(games), [games]);
  const usedSide = side ?? guessSide(games);
  const usedDepth = depth ?? (moves > LONG ? 12 : MAX_LINE_MOVES);
  const { lines, leftOut, tooMany } = useMemo(() => toLines(games, usedSide, usedDepth), [games, usedSide, usedDepth]);
  const usedName = name ?? games.find((g) => g.opening)?.opening?.slice(0, MAX_NAME) ?? '';

  const readFile = async (chosen: File | undefined) => {
    if (!chosen) return;
    setProblem('');
    if (chosen.size > MAX_TEXT) return setProblem('That file is too big. Export one opening at a time.');
    try {
      setText(await chosen.text());
    } catch {
      setProblem('That file couldn’t be read. Try pasting its text instead.');
    }
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (latest !== text || lines.length === 0) return;
    if (!usedName.trim()) return setProblem('Give the opening a name.');
    const made = cleanOpening({ slug: opening?.slug ?? newSlug(), name: usedName.trim(), side: usedSide, lines, at: 0 });
    if (!made) return setProblem('That is too much text for one opening. Split it in two, or shorten the comments.');
    if (!save(made)) return setProblem('This browser couldn’t save it. Its storage may be full or turned off.');
    onSaved(made.slug);
  };

  const nothing = latest.trim() !== '' && !error && lines.length === 0;
  const alert = problem || error;

  return (
    <form onSubmit={submit} className="mt-6 grid gap-8 lg:grid-cols-2 lg:gap-12">
      <div className="min-w-0 space-y-5">
        <div>
          <label htmlFor={`${id}-pgn`} className="mb-1.5 block text-sm font-medium">
            Moves (PGN)
          </label>
          <textarea
            id={`${id}-pgn`}
            value={text}
            onChange={(e) => {
              setText(e.target.value);
              setProblem('');
            }}
            rows={10}
            spellCheck={false}
            autoCapitalize="off"
            autoCorrect="off"
            placeholder="1. e4 e5 2. Nf3 Nc6 3. Bb5 a6 (3... Nf6 4. O-O) 4. Ba4"
            aria-invalid={Boolean(error)}
            aria-describedby={`${id}-problem`}
            className={cn(field, 'resize-y py-2 font-mono sm:text-sm')}
          />
          <div className="mt-2 flex flex-wrap gap-2">
            <Button type="button" variant="outline" className="h-11" onClick={() => file.current?.click()}>
              <FileUp className="mr-2 h-4 w-4" />
              Choose a file
            </Button>
            {text === '' && (
              <Button type="button" variant="ghost" className="h-11" onClick={() => setText(EXAMPLE)}>
                Show an example
              </Button>
            )}
            <input
              ref={file}
              type="file"
              accept=".pgn,.txt,application/x-chess-pgn,text/plain"
              className="hidden"
              aria-label="PGN file"
              onChange={(e) => {
                void readFile(e.target.files?.[0]);
                e.target.value = ''; // so the same file can be chosen again
              }}
            />
          </div>
          <p id={`${id}-problem`} role="alert" className={cn(alert && 'mt-3 border-l-4 border-red-600 pl-3')}>
            {alert}
          </p>
        </div>

        <div>
          <label htmlFor={`${id}-name`} className="mb-1.5 block text-sm font-medium">
            Name
          </label>
          <input
            id={`${id}-name`}
            value={usedName}
            maxLength={MAX_NAME}
            autoComplete="off"
            placeholder="My Ruy Lopez"
            onChange={(e) => {
              setName(e.target.value);
              setProblem('');
            }}
            className={cn(field, 'h-11')}
          />
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <fieldset>
            <legend className="mb-1.5 text-sm font-medium">You play</legend>
            <div className="grid grid-cols-2 gap-2">
              {(['w', 'b'] as const).map((s) => (
                <button
                  key={s}
                  type="button"
                  aria-pressed={usedSide === s}
                  onClick={() => setSide(s)}
                  className={cn(
                    'h-11 border font-semibold transition-colors',
                    usedSide === s ? 'border-primary-600 bg-primary-600 text-white' : 'border-input hover:bg-muted'
                  )}
                >
                  {s === 'w' ? 'White' : 'Black'}
                </button>
              ))}
            </div>
          </fieldset>
          {moves > DEPTHS[0] && (
            <div>
              <span className="mb-1.5 block text-sm font-medium">Learn up to</span>
              <Select value={String(usedDepth)} onValueChange={(v) => setDepth(Number(v))}>
                <SelectTrigger aria-label="Learn up to" className="h-11">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {DEPTHS.filter((d) => d < moves || d === MAX_LINE_MOVES || d === usedDepth).map((d) => (
                    <SelectItem key={d} value={String(d)}>
                      {d === MAX_LINE_MOVES ? (moves > d ? `Move ${d}, the most` : 'The end') : `Move ${d}`}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}
        </div>
      </div>

      <div className="min-w-0">
        <h2 className="text-2xl font-bold" aria-live="polite">
          {lines.length === 0 ? 'Your lines' : lines.length === 1 ? '1 line to learn' : `${lines.length} lines to learn`}
        </h2>
        {lines.length === 0 && (
          <p className="mt-2 text-muted-foreground">
            {nothing
              ? skipped > 0
                ? 'This starts from a set-up position. Openings have to start from move one.'
                : 'There is no line here yet. A line needs at least two moves of yours.'
              : 'Each one shows up here as soon as there are moves to read.'}
          </p>
        )}
        {lines.length > 0 && (
          <ul className="mt-3 max-h-[26rem] overflow-y-auto border-t-2 border-foreground" tabIndex={0} aria-label="Lines found">
            {lines.map((l) => (
              <li key={l.id} className="border-b border-border py-2.5">
                <span className="block break-words font-semibold">{l.name}</span>
                <span className="mt-0.5 block font-mono text-sm text-muted-foreground">{written(l.moves)}</span>
              </li>
            ))}
          </ul>
        )}
        {leftOut.length > 0 && (
          <div className="mt-4 border-l-4 border-signal pl-3 text-sm">
            <p>
              You have more than one move in {leftOut.length === 1 ? 'one position' : 'some positions'}. The first one counts, so
              this was left out:
            </p>
            <ul className="mt-1 font-mono">
              {leftOut.slice(0, 5).map((l) => (
                <li key={l}>{l}</li>
              ))}
            </ul>
            {leftOut.length > 5 && <p className="mt-1">and {leftOut.length - 5} more.</p>}
          </div>
        )}
        {tooMany > 0 && (
          <p className="mt-4 border-l-4 border-signal pl-3 text-sm">
            One opening holds {lines.length} lines, so {tooMany} more won’t be saved. Split it into two openings to keep them all.
          </p>
        )}
        {skipped > 0 && lines.length > 0 && (
          <p className="mt-4 text-sm text-muted-foreground">
            {skipped === 1 ? 'One chapter starts' : `${skipped} chapters start`} from a set-up position and can’t be used.
          </p>
        )}
        <div className="mt-6 flex flex-wrap gap-2">
          <Button type="submit" className="h-11 flex-1 sm:flex-none sm:px-8" disabled={lines.length === 0 || latest !== text}>
            {opening ? 'Save changes' : 'Save and learn'}
          </Button>
          <Button type="button" variant="outline" className="h-11" onClick={onCancel}>
            Cancel
          </Button>
        </div>
      </div>
    </form>
  );
}

/** The moves without their comments, numbered. */
function written(moves: string): string {
  return moves
    .replace(/\{[^}]*\}/g, '')
    .split(/\s+/)
    .filter(Boolean)
    .map((san, i) => (i % 2 === 0 ? `${i / 2 + 1}.${san}` : san))
    .join(' ');
}
