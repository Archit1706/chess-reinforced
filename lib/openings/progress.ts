/** Which opening lines are learned and when to repeat them. Pure, apart from localStorage. */

export interface LineProgress {
  /** Clean runs from memory in a row. */
  level: number;
  /** When to play it again, as a timestamp. */
  due: number;
  /** When it was last played. Missing on lines saved before accounts synced. */
  at?: number;
  /** The account doesn't have this run yet. */
  unsent?: boolean;
}
/** A line as sent to and from /api/openings. */
export interface SyncedLine {
  id: string;
  level: number;
  due: number;
  at: number;
}
export type OpeningProgress = Record<string, LineProgress>;
export type LineState = 'new' | 'learned' | 'due';

const KEY = 'chess-openings';
const GUEST = 'guest';
const DAY = 86_400_000;
/** Days until the next repeat after 1, 2, 3... clean runs. */
const GAPS = [1, 3, 7, 21, 60];

/** A clean run waits longer each time. A slip starts the line again. */
export function afterRun(prev: LineProgress | undefined, clean: boolean, now: number): LineProgress {
  if (!clean) return { level: 0, due: now, at: now, unsent: true };
  // Repeating a line early is fine, but doesn't count as remembering it for longer.
  if (prev && prev.level > 0 && prev.due > now) return prev;
  const level = (prev?.level ?? 0) + 1;
  return { level, due: now + GAPS[Math.min(level, GAPS.length) - 1] * DAY, at: now, unsent: true };
}

/** A line that slipped is due at once, so it comes back even if the reader leaves. */
export function lineState(p: LineProgress | undefined, now: number): LineState {
  if (!p) return 'new';
  return p.level === 0 || p.due <= now ? 'due' : 'learned';
}

/** Played from memory without help, last time. */
export const isKnown = (p: LineProgress | undefined) => (p?.level ?? 0) > 0;

/** Due lines of all openings, longest overdue first. A line that just slipped goes last. */
export function dueLines<T extends { id: string }>(lines: T[], progress: OpeningProgress, now: number): T[] {
  return lines
    .filter((l) => lineState(progress[l.id], now) === 'due')
    .sort((a, b) => progress[a.id].due - progress[b.id].due);
}

/** The next line to practice: from another opening than the last one if possible. */
export function pickDue<T extends { id: string; opening: string }>(due: T[], last?: T): T | undefined {
  return due.find((l) => l.opening !== last?.opening) ?? due.find((l) => l.id !== last?.id) ?? due[0];
}

/** When the next learned line comes back, or null if there is none. */
export function nextDueAt(ids: string[], progress: OpeningProgress): number | null {
  const times = ids.flatMap((id) => (progress[id] ? [progress[id].due] : []));
  return times.length > 0 ? Math.min(...times) : null;
}

/** "later today", "tomorrow", "in 3 days". */
export function dayLabel(then: number, now: number): string {
  const midnight = (t: number) => new Date(t).setHours(0, 0, 0, 0);
  const days = Math.round((midnight(then) - midnight(now)) / DAY);
  if (days <= 0) return 'later today';
  return days === 1 ? 'tomorrow' : `in ${days} days`;
}

/** For the home page's list. */
export function openingsToday(ids: string[], progress: OpeningProgress, now: Date) {
  const mine = ids.flatMap((id) => (progress[id] ? [progress[id]] : []));
  return {
    due: mine.filter((p) => lineState(p, now.getTime()) === 'due').length,
    playedToday: mine.some((p) => p.at && new Date(p.at).toDateString() === now.toDateString()),
  };
}

/** Where to start: a line due again, else the first not learned, else the first. */
export function nextLine(ids: string[], progress: OpeningProgress, now: number): number {
  const states = ids.map((id) => lineState(progress[id], now));
  const due = states.indexOf('due');
  return due >= 0 ? due : Math.max(0, states.indexOf('new'));
}

const isNumber = (n: unknown) => typeof n === 'number' && Number.isFinite(n);
const valid = (p: unknown): p is LineProgress =>
  typeof p === 'object' && p !== null && isNumber((p as LineProgress).level) && isNumber((p as LineProgress).due);

/** Per player, as several accounts may use one browser. */
const keyFor = (owner: string) => (owner === GUEST ? KEY : `${KEY}:${owner}`);

function read(owner: string): OpeningProgress {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(keyFor(owner)) ?? '{}');
    if (typeof saved !== 'object' || saved === null) return {};
    return Object.fromEntries(Object.entries(saved).filter(([, p]) => valid(p)));
  } catch {
    return {};
  }
}

/** False when storage is disabled or full. */
export function writeProgress(owner: string, progress: OpeningProgress): boolean {
  try {
    localStorage.setItem(keyFor(owner), JSON.stringify(progress));
    return true;
  } catch {
    return false;
  }
}

const playedAt = (p: LineProgress | undefined) => p?.at ?? 0;

/** What this browser knows. Lines learned before signing in move into the account. */
export function readProgress(owner: string): OpeningProgress {
  const own = read(owner);
  if (owner === GUEST) return own;
  const guest = Object.entries(read(GUEST));
  if (guest.length === 0) return own;
  for (const [id, p] of guest) {
    if (!own[id] || playedAt(p) > playedAt(own[id])) own[id] = { ...p, at: playedAt(p), unsent: true };
  }
  if (writeProgress(owner, own)) {
    try {
      localStorage.removeItem(KEY);
    } catch {
      /* the next read does the same again */
    }
  }
  return own;
}

export const unsentLines = (progress: OpeningProgress): SyncedLine[] =>
  Object.entries(progress).flatMap(([id, { level, due, at = 0, unsent }]) =>
    unsent ? [{ id, level, due, at }] : []
  );

/** Take in the account's lines. A line played here since `sent` was sent stays unsent. */
export function mergeServer(
  local: OpeningProgress,
  server: SyncedLine[],
  sent: SyncedLine[]
): OpeningProgress {
  const merged = { ...local };
  const settled = new Set(sent.filter((s) => playedAt(local[s.id]) === s.at).map((s) => s.id));
  // Also settles a line the server didn't want, such as one no longer taught.
  for (const id of settled) merged[id] = { ...merged[id], unsent: undefined };
  for (const { id, level, due, at } of server) {
    if (settled.has(id) || !local[id] || at >= playedAt(local[id])) merged[id] = { level, due, at };
  }
  return merged;
}
