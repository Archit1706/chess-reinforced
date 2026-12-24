/** Client-side famous-game access. Never throws. */

import { loadJson } from '@/lib/load';
import type { FamousGameDetail, FamousGameSummary } from './types';

export const fetchFamousGames = () => loadJson<FamousGameSummary[]>('/api/famous-games');

export const fetchFamousGame = (id: string) =>
  loadJson<FamousGameDetail>(`/api/famous-games/${encodeURIComponent(id)}`);
