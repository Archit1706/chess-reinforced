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
      const san = game.move(move).san + (move.match(/[?!]+$/)?.[0] ?? '');
      line.push(white ? `${number}.${san}` : i === 0 ? `${number}...${san}` : san);
    } catch {
      break;
    }
  }
  return line;
}

/** Expand a legal move sequence into FEN frames for animation. */
export function framesFromMoves(startFen: string | undefined, moves: string[]): string[] {
  const game = startFen ? new Chess(startFen) : new Chess();
  const frames = [game.fen()];
  for (const mv of moves) {
    let ok = false;
    try {
      ok = !!game.move(mv);
    } catch {
      ok = false;
    }
    if (!ok && mv.length >= 4) {
      try {
        ok = !!game.move({ from: mv.slice(0, 2), to: mv.slice(2, 4), promotion: mv[4] as never });
      } catch {
        ok = false;
      }
    }
    frames.push(game.fen());
  }
  return frames;
}
