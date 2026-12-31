/** How the coach talks. A level sets everything; any single choice can be changed on top of it. */
import type { MoveClassification } from '@/types/chess';

export type CoachLevel = 'beginner' | 'improving' | 'club' | 'advanced';

export interface CoachStyle {
  /** "knight to f3" or "Nf3". */
  moves: 'words' | 'notation';
  /** The smallest slip worth stopping at. */
  from: 'blunder' | 'mistake' | 'inaccuracy';
  length: 'short' | 'full';
  tone: 'encouraging' | 'direct';
  /** Say what chess terms mean. */
  terms: boolean;
  /** Write out the moves that prove the point. */
  lines: boolean;
  /** Engine scores. */
  numbers: boolean;
  /** Also comment on good moves. */
  praise: boolean;
  /** Whose slips to stop at. */
  sides: 'mine' | 'both';
  /** Let the player look for the better move before it is shown. */
  guess: boolean;
}

export interface CoachSettings {
  /** `auto` follows the player's rating. */
  level: CoachLevel | 'auto';
  changes: Partial<CoachStyle>;
}

export const DEFAULT_COACH: CoachSettings = { level: 'auto', changes: {} };

const base: CoachStyle = {
  moves: 'notation',
  from: 'mistake',
  length: 'full',
  tone: 'encouraging',
  terms: true,
  lines: true,
  numbers: false,
  praise: true,
  sides: 'mine',
  guess: false,
};

export const LEVELS: Record<CoachLevel, { name: string; about: string; style: CoachStyle }> = {
  beginner: {
    name: 'Beginner',
    about: 'Moves in words, every term explained, only the big moments.',
    style: { ...base, moves: 'words', lines: false },
  },
  improving: {
    name: 'Improving',
    about: 'Chess notation with short lines, and terms still explained.',
    style: base,
  },
  club: {
    name: 'Club player',
    about: 'Smaller slips too, with full lines and engine scores.',
    style: { ...base, from: 'inaccuracy', tone: 'direct', terms: false, numbers: true },
  },
  advanced: {
    name: 'Advanced',
    about: 'Straight to the point: both sides, lines and scores.',
    style: {
      ...base,
      from: 'inaccuracy',
      length: 'short',
      tone: 'direct',
      terms: false,
      numbers: true,
      praise: false,
      sides: 'both',
    },
  },
};

export function levelFor(rating: number): CoachLevel {
  if (rating < 1000) return 'beginner';
  if (rating < 1500) return 'improving';
  return rating < 1900 ? 'club' : 'advanced';
}

export function resolveCoach(settings: CoachSettings, rating: number): { level: CoachLevel; style: CoachStyle } {
  const level = settings.level === 'auto' || !LEVELS[settings.level] ? levelFor(rating) : settings.level;
  return { level, style: { ...LEVELS[level].style, ...settings.changes } };
}

const RANK: Partial<Record<MoveClassification, number>> = { inaccuracy: 1, mistake: 2, blunder: 3 };
/** Is this slip big enough for the player's settings? */
export const isWorthStopping = (c: MoveClassification, from: CoachStyle['from']) => (RANK[c] ?? 0) >= RANK[from]!;
