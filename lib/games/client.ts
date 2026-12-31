/**
 * Client-side access to the saved-games API. Nothing here throws, so a blocked
 * DB or signed-out session never crashes the UI.
 */

import { loadJson } from '@/lib/load';
import { saveJson } from '@/lib/outbox';
import type { GameDetailDTO, GameSummaryDTO, SaveGameInput } from './types';

/** Persist a finished game. Offline, it is kept and sent later. */
export async function saveGameResult(input: SaveGameInput): Promise<void> {
  await saveJson('/api/games', { ...input });
}

export const fetchGames = () => loadJson<GameSummaryDTO[]>('/api/games');

/** The same games with their moves. */
export const fetchGamesWithMoves = () => loadJson<GameDetailDTO[]>('/api/games?moves=1');

export const fetchGame = (id: string) =>
  loadJson<GameDetailDTO>(`/api/games/${encodeURIComponent(id)}`);

/** Delete a game. Returns true on success. */
export async function deleteGame(id: string): Promise<boolean> {
  try {
    const res = await fetch(`/api/games/${id}`, { method: 'DELETE' });
    return res.ok;
  } catch (error) {
    console.warn('Failed to delete game:', error);
    return false;
  }
}
