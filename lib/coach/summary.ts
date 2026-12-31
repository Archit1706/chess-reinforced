/** The game as a whole: what went well, where it turned, and what to practise. */
import type { Color } from 'chess.js';
import { winPercent } from '@/lib/analysis';
import type { GameAnalysis } from '@/types/chess';
import type { Facts, Phase } from './facts';
import { isWorthStopping, type CoachStyle } from './settings';
import { themeOf, type Theme } from './themes';

export interface GameSummary {
  moves: number;
  accuracy: number;
  slips: number;
  blunders: number;
  /** The move that changed the game most. */
  turning?: Facts;
  /** What the slips had in common, most frequent first. */
  habits: { theme: Theme; plies: number[] }[];
  /** Best finds: moves that won something, or mated. */
  finds: Facts[];
  /** Where the most was lost, when one part of the game stands out. */
  weakest?: Phase;
  /** Moves in a row, at the best stretch, without a slip. */
  streak: number;
}

/** Winning chances given away by a move, in percentage points. */
export const swing = (f: Facts) => Math.max(0, winPercent(f.analyzed.before) - winPercent(f.analyzed.after));
const MIN_TURN = 15;

export function summarize(facts: Facts[], analysis: GameAnalysis, color: Color, from: CoachStyle['from']): GameSummary {
  const mine = facts.filter((f) => f.move.color === color);
  const slips = mine.filter((f) => isWorthStopping(f.analyzed.classification, from));

  const byTheme = new Map<Theme, Facts[]>();
  for (const f of slips) byTheme.set(themeOf(f), [...(byTheme.get(themeOf(f)) ?? []), f]);
  const total = (fs: Facts[]) => fs.reduce((sum, f) => sum + swing(f), 0);
  const habits = [...byTheme]
    .sort(([, a], [, b]) => b.length - a.length || total(b) - total(a))
    .slice(0, 3)
    .map(([theme, fs]) => ({ theme, plies: fs.map((f) => f.ply) }));

  // Either side's move can be the one that decided it.
  const turning = facts.reduce<Facts | undefined>((top, f) => (swing(f) > (top ? swing(top) : MIN_TURN) ? f : top), undefined);

  const phases = (['opening', 'middlegame', 'endgame'] as const)
    .map((phase) => ({ phase, lost: total(mine.filter((f) => f.phase === phase)) }))
    .sort((a, b) => b.lost - a.lost);
  const lost = phases.reduce((sum, p) => sum + p.lost, 0);

  let streak = 0;
  let run = 0;
  for (const f of mine) {
    run = isWorthStopping(f.analyzed.classification, 'inaccuracy') ? 0 : run + 1;
    streak = Math.max(streak, run);
  }

  return {
    moves: mine.length,
    accuracy: analysis.accuracy[color === 'w' ? 'white' : 'black'],
    slips: slips.length,
    blunders: mine.filter((f) => f.analyzed.classification === 'blunder').length,
    turning,
    habits,
    finds: mine.filter((f) => f.found && f.found.kind !== 'mate').slice(0, 3),
    weakest: lost >= 30 && phases[0].lost / lost >= 0.6 ? phases[0].phase : undefined,
    streak,
  };
}
