import { Chess } from 'chess.js';

/**
 * The landing page's playable position: Morphy's Opera Game (Paris, 1858)
 * with White about to play the final move. Rd8# is the only mate.
 */
export const HERO_FEN = '1n2kb1r/p4ppp/4q3/4p1B1/4P3/8/PPP2PPP/2KR4 w k - 1 17';
export const HERO_SOLUTION = { from: 'd1', to: 'd8' };

export type HeroResult =
  | { kind: 'illegal' }
  | { kind: 'wrong'; san: string; to: string }
  | { kind: 'solved'; san: string; fen: string };

export function tryHeroMove(from: string, to: string): HeroResult {
  const game = new Chess(HERO_FEN);
  try {
    const move = game.move({ from, to, promotion: 'q' });
    return game.isCheckmate()
      ? { kind: 'solved', san: move.san, fen: game.fen() }
      : { kind: 'wrong', san: move.san, to };
  } catch {
    return { kind: 'illegal' };
  }
}

export function heroMovesFrom(square: string): string[] {
  return new Chess(HERO_FEN)
    .moves({ verbose: true })
    .filter((m) => m.from === square)
    .map((m) => m.to);
}
