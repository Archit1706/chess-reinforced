/** Shared with the browser, so this file must not import the endgame texts. */
import type { Target } from '@/lib/lessons/playout';

export interface DrillPosition {
  /** Unique across endgames; progress is stored under it. */
  id: string;
  name: string;
  fen: string;
  target: Target;
  idea: string;
  /** Moves best play needs, for checkmates. */
  best?: number;
  /** A winning first move (SAN) for the hint, where a short engine search may miss it. */
  first?: string;
}

/** Where a position lives, to send the reader to one that is due. */
export interface EndgameRef {
  id: string;
  name: string;
  href: string;
}
