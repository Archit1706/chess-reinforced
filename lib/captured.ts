import type { PieceSymbol } from 'chess.js';

/** Capture order on the board edge: pawns first, like pieces set down in a row. */
const ORDER: PieceSymbol[] = ['p', 'n', 'b', 'r', 'q'];

/** Pieces captured by `color` in the given moves, grouped by kind. */
export function capturedBy(
  moves: { color: 'w' | 'b'; captured?: PieceSymbol }[],
  color: 'w' | 'b'
): { piece: PieceSymbol; count: number }[] {
  return ORDER.map((piece) => ({
    piece,
    count: moves.filter((m) => m.color === color && m.captured === piece).length,
  })).filter((group) => group.count > 0);
}
