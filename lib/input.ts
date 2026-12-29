/** Helpers for reading untrusted request data. */

/** A non-negative integer no larger than `max`, or undefined if not a number. */
export function boundedInt(value: unknown, max: number): number | undefined {
  if (typeof value !== 'number' || !Number.isFinite(value)) return undefined;
  return Math.min(max, Math.max(0, Math.floor(value)));
}

const MAX_BACKDATE_MS = 31 * 24 * 60 * 60 * 1000;

/** When a save happened, for ones made offline and sent later. Never in the future. */
export function savedAt(value: unknown, now = new Date()): Date {
  const time = typeof value === 'string' ? Date.parse(value) : NaN;
  const valid = time <= now.getTime() && time >= now.getTime() - MAX_BACKDATE_MS;
  return valid ? new Date(time) : now;
}

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;

/** The id a client gave its save, so a repeat can be recognised. */
export function saveId(value: unknown): string | undefined {
  return typeof value === 'string' && UUID.test(value) ? value : undefined;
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
