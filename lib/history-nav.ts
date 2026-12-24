/**
 * Positions in a game's move history, as stored in the game store.
 *
 * `historyIndex` is the index of the last move shown on the board, plus two
 * sentinels: the live position, and the position before the first move.
 */
export const LIVE_INDEX = -1;
export const START_INDEX = -2;

/** Number of plies shown on the board for a given `historyIndex`. */
export function viewedPly(historyIndex: number, length: number): number {
  if (historyIndex === LIVE_INDEX) return length;
  if (historyIndex === START_INDEX) return 0;
  return historyIndex + 1;
}

/** The `historyIndex` that shows the position after `ply` plies (clamped). */
export function indexForPly(ply: number, length: number): number {
  if (ply >= length) return LIVE_INDEX;
  if (ply <= 0) return START_INDEX;
  return ply - 1;
}
