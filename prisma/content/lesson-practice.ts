/**
 * Real-game positions at the end of a lesson, by Lichess theme. A later theme only
 * tops up an earlier one that has too few. `exclude` lists puzzles the lesson's own
 * text already shows. Lessons not listed here have their exercises in the text.
 */
export interface LessonPractice {
  themes: string[];
  count?: number;
  /** Leave out puzzles rated below this. */
  from?: number;
  exclude?: string[];
  /** Slug of the full puzzle set on this theme. */
  more?: string;
}

export const lessonPractice: Record<string, LessonPractice> = {
  forks: { themes: ['fork'], more: 'fork' },
  pins: { themes: ['pin'], more: 'pin' },
  skewers: { themes: ['skewer'], more: 'skewer' },
  'discovered-attacks': { themes: ['discoveredAttack'], more: 'discovered-attack' },
  'double-attack': { themes: ['fork'], from: 850, more: 'fork' },
  'removing-the-defender': { themes: ['capturingDefender', 'deflection'], from: 1100, exclude: ['00Bp0'], more: 'deflection' },
  'deflection-decoy': { themes: ['deflection'], exclude: ['00AoZ', '003IM', '001w5'], more: 'deflection' },
  'back-rank-mate': { themes: ['backRankMate'], more: 'back-rank-mate' },
  'queen-king-mate': { themes: ['mateIn1'], more: 'mate-in-1' },
  'smothered-mate': { themes: ['smotheredMate'], more: 'mate-in-2' },
  'scholars-mate': { themes: ['attackingF2F7'] },
  'pawn-promotion': { themes: ['promotion'] },
  'piece-values-and-trading': { themes: ['hangingPiece'] },
  prophylaxis: { themes: ['defensiveMove'] },
  zwischenzug: { themes: ['intermezzo'], count: 3, exclude: ['00Htd', '009XT'] },
  'the-windmill': { themes: ['discoveredCheck'], more: 'discovered-attack' },
  'clearance-sacrifice': { themes: ['clearance'], exclude: ['00M92', '00KhM'] },
  interference: { themes: ['interference'], count: 2, exclude: ['002LF'] },
  desperado: { themes: ['trappedPiece'], count: 4 },
  'rook-endgames': { themes: ['rookEndgame'], from: 1000, more: 'rook-endgame' },
  'king-pawn-endgame': { themes: ['pawnEndgame'], more: 'pawn-endgame' },
  'passed-pawns': { themes: ['advancedPawn'], from: 800 },
  'good-and-bad-bishops': { themes: ['bishopEndgame'] },
  'greek-gift': { themes: ['sacrifice'], from: 900, more: 'sacrifice' },
  'pawn-storms': { themes: ['kingsideAttack'], from: 900 },
};
