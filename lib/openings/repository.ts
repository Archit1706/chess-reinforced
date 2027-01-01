/** Opening progress stored with an account. */

import { prisma } from '@/lib/db';
import { boundedInt } from '@/lib/input';
import { allPositionIds } from '@/lib/endgames/catalog';
import { allLineIds } from './lines';
import { isOwnLine, MAX_OPENINGS } from './own';
import { MAX_LINES } from './pgn';
import type { SyncedLine } from './progress';

/** Endgame positions are stored in the same table; their ids start with "endgames/". */
const known = new Set([...allLineIds, ...allPositionIds]);
const MAX_LEVEL = 100;
/** Per account. Lines the reader wrote have ids of their own, so only their number can be limited. */
const MAX_ROWS = known.size + 2 * MAX_OPENINGS * MAX_LINES;
/** A little over the longest gap in progress.ts. */
const MAX_WAIT_MS = 61 * 86_400_000;

/** Lines from a request: known ones only, once each, with believable times. */
export function parseLines(value: unknown, now = Date.now()): SyncedLine[] {
  if (!Array.isArray(value)) return [];
  const lines = new Map<string, SyncedLine>();
  for (const item of value.slice(0, known.size + MAX_OPENINGS * MAX_LINES)) {
    const { id, level, due, at } = (item ?? {}) as Record<string, unknown>;
    const line = {
      level: boundedInt(level, MAX_LEVEL),
      due: boundedInt(due, now + MAX_WAIT_MS),
      at: boundedInt(at, now), // a clock running fast mustn't win for ever
    };
    if (typeof id !== 'string' || !(known.has(id) || isOwnLine(id))) continue;
    if (line.level === undefined || line.due === undefined || line.at === undefined) continue;
    lines.set(id, { id, level: line.level, due: line.due, at: line.at });
  }
  return [...lines.values()];
}

/** Store the lines that are newer than the account's, then return all of them. */
export async function syncOpenings(userId: string, lines: SyncedLine[]): Promise<SyncedLine[]> {
  if (lines.some((l) => isOwnLine(l.id)) && (await prisma.openingProgress.count({ where: { userId } })) > MAX_ROWS) {
    lines = lines.filter((l) => !isOwnLine(l.id));
  }
  if (lines.length > 0) {
    const rows = lines.map((l) => ({
      userId,
      lineId: l.id,
      level: l.level,
      dueAt: new Date(l.due),
      playedAt: new Date(l.at),
    }));
    const { count } = await prisma.openingProgress.createMany({ data: rows, skipDuplicates: true });
    if (count < rows.length) {
      await prisma.$transaction(
        rows.map(({ level, dueAt, playedAt, lineId }) =>
          prisma.openingProgress.updateMany({
            where: { userId, lineId, playedAt: { lt: playedAt } },
            data: { level, dueAt, playedAt },
          })
        )
      );
    }
  }
  const all = await prisma.openingProgress.findMany({ where: { userId } });
  return all.map((r) => ({
    id: r.lineId,
    level: r.level,
    due: r.dueAt.getTime(),
    at: r.playedAt.getTime(),
  }));
}
