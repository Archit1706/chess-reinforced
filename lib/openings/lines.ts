/** Openings read into moves the board and the page text can use. */
import { openings, type Opening } from '@/prisma/content/openings';
import { lineId, replayLines } from './replay';
import type { PracticeLine, TrainerLine } from './types';

export const openingPath = (slug: string) => `/openings/${slug}`;
export const findOpening = (slug: string) => openings.find((o) => o.slug === slug);

/** Every move of every line. Throws on an illegal one, which fails the build. */
export const openingLines = (opening: Opening): TrainerLine[] => replayLines(opening.slug, opening.side, opening.lines);

export const allLineIds = openings.flatMap((o) => o.lines.map((l) => lineId(o.slug, l.id)));

export const practiceLines = (): PracticeLine[] =>
  openings.flatMap((o) => {
    const definedAt = o.first.split(' ').length;
    return openingLines(o).map((line) => ({ ...line, opening: o.name, side: o.side, definedAt }));
  });

export { lineId, openings };
