import { Chess } from 'chess.js';

/** Moves (SAN or UCI) as numbered SAN, one string per move: ["1.e4", "e5", "2.Nf3"]. */
export function numberedLine(fen: string | undefined, moves: string[]): string[] {
  const game = fen ? new Chess(fen) : new Chess();
  const line: string[] = [];
  for (const [i, move] of moves.entries()) {
    const white = game.turn() === 'w';
    const number = game.moveNumber();
    try {
      // chess.js reads SAN and UCI alike.
      const { san } = game.move(move);
      line.push(white ? `${number}.${san}` : i === 0 ? `${number}...${san}` : san);
    } catch {
      break;
    }
  }
  return line;
}
