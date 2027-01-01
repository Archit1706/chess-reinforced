/** A reader's own openings, stored with their account. */
import type { Prisma } from '@prisma/client';
import { prisma } from '@/lib/db';
import { boundedInt } from '@/lib/input';
import { cleanOpening, MAX_OPENINGS, type OwnOpening } from './own';

/** Deleted ones count too, as their rows stay. */
const MAX_ROWS = MAX_OPENINGS * 10;

/** Openings from a request, once each. Only the shape is checked: the browser reads the moves, and only its owner's. */
export function parseOpenings(value: unknown, now = Date.now()): OwnOpening[] {
  if (!Array.isArray(value)) return [];
  const openings = new Map<string, OwnOpening>();
  for (const item of value.slice(0, MAX_ROWS)) {
    const o = cleanOpening(item);
    // A clock running fast mustn't win for ever.
    if (o) openings.set(o.slug, { ...o, at: boundedInt(o.at, now) ?? 0 });
  }
  return [...openings.values()];
}

/** Store the ones that are newer than the account's, then return all of them. */
export async function syncOwnOpenings(userId: string, openings: OwnOpening[]): Promise<OwnOpening[]> {
  if (openings.length > 0) {
    const stored = await prisma.ownOpening.findMany({ where: { userId }, select: { slug: true } });
    const have = new Set(stored.map((r) => r.slug));
    const fresh = openings.filter((o) => !have.has(o.slug)).slice(0, Math.max(0, MAX_ROWS - have.size));
    const row = (o: OwnOpening) => ({
      name: o.name,
      side: o.side,
      lines: o.lines.map(({ id, name, moves }) => ({ id, name, moves })) as Prisma.InputJsonValue,
      changedAt: new Date(o.at),
      deleted: o.deleted ?? false,
    });
    await prisma.$transaction([
      // Before the updates, so one that another browser just added is updated by them.
      prisma.ownOpening.createMany({ data: fresh.map((o) => ({ userId, slug: o.slug, ...row(o) })), skipDuplicates: true }),
      ...openings.map((o) =>
        prisma.ownOpening.updateMany({ where: { userId, slug: o.slug, changedAt: { lt: new Date(o.at) } }, data: row(o) })
      ),
    ]);
  }
  const all = await prisma.ownOpening.findMany({ where: { userId }, orderBy: { changedAt: 'asc' } });
  return all.flatMap((r) => {
    const o = cleanOpening({ slug: r.slug, name: r.name, side: r.side, lines: r.lines, at: r.changedAt.getTime(), deleted: r.deleted });
    return o ? [o] : [];
  });
}
