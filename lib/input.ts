/** Helpers for reading untrusted request data. */

/** A non-negative integer no larger than `max`, or undefined if not a number. */
export function boundedInt(value: unknown, max: number): number | undefined {
  if (typeof value !== 'number' || !Number.isFinite(value)) return undefined;
  return Math.min(max, Math.max(0, Math.floor(value)));
}

/** Split a comma-separated parameter, keeping at most `max` non-empty items. */
export function boundedList(value: string | null, max: number): string[] {
  return value ? value.split(',').filter(Boolean).slice(-max) : [];
}

/** Whole seconds from `now` until the next UTC midnight (at least 1). */
export function secondsUntilUtcMidnight(now = new Date()): number {
  const midnight = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1);
  return Math.max(1, Math.ceil((midnight - now.getTime()) / 1000));
}
