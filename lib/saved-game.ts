/**
 * The unfinished game against the computer, kept in localStorage so a reload or
 * a phone closing the tab doesn't lose it. Moves are replayed through chess.js
 * on load, so anything damaged is dropped instead of breaking the board.
 */

import { Chess, type Move } from 'chess.js';
import type { ChessColor } from '@/types/chess';

const KEY = 'chess-unfinished-game';

export interface SavedGame {
  game: Chess;
  playerColor: ChessColor;
}

/** Storage can throw in private mode or when full; the game goes on without it. */
function tryStorage<T>(action: (storage: Storage) => T): T | null {
  try {
    return action(window.localStorage);
  } catch {
    return null;
  }
}

export function saveGame(history: Move[], playerColor: ChessColor): void {
  const data = { start: history[0]?.before, moves: history.map((m) => m.san), playerColor };
  tryStorage((s) => s.setItem(KEY, JSON.stringify(data)));
}

export function clearSavedGame(): void {
  tryStorage((s) => s.removeItem(KEY));
}

export function loadSavedGame(): SavedGame | null {
  const raw = tryStorage((s) => s.getItem(KEY));
  if (!raw) return null;
  try {
    const { start, moves, playerColor } = JSON.parse(raw);
    if (playerColor !== 'w' && playerColor !== 'b') throw new Error('No player color');
    const game = new Chess(start);
    for (const san of moves) game.move(san);
    if (moves.length === 0 || game.isGameOver()) throw new Error('Nothing to resume');
    return { game, playerColor };
  } catch {
    clearSavedGame();
    return null;
  }
}
