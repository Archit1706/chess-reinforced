/** Openings read into moves the board and the page text can use. */
import { Chess } from 'chess.js';
import { openings, type Opening } from '@/prisma/content/openings';
import type { PracticeLine, TrainerLine, TrainerMove } from './types';

export const openingPath = (slug: string) => `/openings/${slug}`;
export const findOpening = (slug: string) => openings.find((o) => o.slug === slug);
export const lineId = (slug: string, line: string) => `${slug}/${line}`;

/** Every move of every line. Throws on an illegal one, which fails the build. */
export function openingLines(opening: Opening): TrainerLine[] {
  const notes = new Map<string, string>();
  return opening.lines.map((line) => {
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
    const mine = opening.side === 'w' ? 0 : 1;
    moves.forEach((m, i) => {
      if (!m.note && i % 2 === mine) m.note = notes.get(m.fen);
    });
    return { id: lineId(opening.slug, line.id), name: line.name, plan: line.plan, moves };
  });
}

export const allLineIds = openings.flatMap((o) => o.lines.map((l) => lineId(o.slug, l.id)));

export const practiceLines = (): PracticeLine[] =>
  openings.flatMap((o) => {
    const definedAt = o.first.split(' ').length;
    return openingLines(o).map((line) => ({ ...line, opening: o.name, side: o.side, definedAt }));
  });

export { openings };
