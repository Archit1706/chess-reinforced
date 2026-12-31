/** Endgames read into positions the board and the page text can use. Server only. */
import { endgames, type Endgame } from '@/prisma/content/endgames';
import { parseTarget } from '@/lib/lessons/playout';
import type { DrillPosition, EndgameRef } from './types';

export const endgamePath = (slug: string) => `/endgames/${slug}`;
export const findEndgame = (slug: string) => endgames.find((e) => e.slug === slug);

/**
 * Stored beside the opening lines, in the same table and the same browser copy.
 * The prefix keeps them apart: no opening may be called "endgames".
 */
export const positionId = (slug: string, position: string) => `endgames/${slug}/${position}`;

/** Throws on a target it can't read, which fails the build. */
export const drillPositions = (e: Endgame): DrillPosition[] =>
  e.positions.map(({ id, name, fen, target, idea, best, first }) => {
    const parsed = parseTarget(target);
    if (!parsed) throw new Error(`Unknown target "${target}" in ${e.slug}/${id}`);
    return { id: positionId(e.slug, id), name, fen, target: parsed, idea, best, first };
  });

export const endgameRefs: EndgameRef[] = endgames.flatMap((e) =>
  e.positions.map((p) => ({
    id: positionId(e.slug, p.id),
    name: `${e.name}, ${p.name}`,
    href: `${endgamePath(e.slug)}?position=${p.id}`,
  }))
);

export const allPositionIds = endgameRefs.map((r) => r.id);

export const groups = [
  { id: 'mates', title: 'Basic checkmates' },
  { id: 'pawns', title: 'Pawn endgames' },
  { id: 'rooks', title: 'Rook endgames' },
  { id: 'pieces', title: 'Queens and bishops' },
] as const;
