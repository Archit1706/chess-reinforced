/** Lines written as SAN with {notes}, read into moves. Also used in the browser, so no opening texts here. */
import { Chess } from 'chess.js';
import type { TrainerLine, TrainerMove } from './types';

export interface WrittenLine {
  id: string;
  name: string;
  moves: string;
  plan: string;
}

export const lineId = (slug: string, line: string) => `${slug}/${line}`;

/** Throws on an illegal move. A note is shared with every line through the same position. */
export function replayLines(slug: string, side: 'w' | 'b', lines: WrittenLine[]): TrainerLine[] {
  const notes = new Map<string, string>();
  return lines.map((line) => {
    const game = new Chess();
    const moves: TrainerMove[] = [];
    for (const [, note, san] of line.moves.matchAll(/\{([^}]*)\}|(\S+)/g)) {
      if (note) {
        const last = moves[moves.length - 1];
        last.note = note;
        notes.set(last.fen, note);
      } else {
        const played = game.move(san);
        moves.push({ san: played.san, from: played.from, to: played.to, fen: game.fen() });
      }
    }
    const mine = side === 'w' ? 0 : 1;
    moves.forEach((m, i) => {
      if (!m.note && i % 2 === mine) m.note = notes.get(m.fen);
    });
    return { id: lineId(slug, line.id), name: line.name, plan: line.plan, moves };
  });
}
