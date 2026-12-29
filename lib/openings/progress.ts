/** Which opening lines are learned and when to repeat them. Kept in this browser. */

export interface LineProgress {
  /** Clean runs from memory in a row. */
  level: number;
  /** When to play it again, as a timestamp. */
  due: number;
}
export type OpeningProgress = Record<string, LineProgress>;
export type LineState = 'new' | 'learned' | 'due';

const KEY = 'chess-openings';
const DAY = 86_400_000;
/** Days until the next repeat after 1, 2, 3... clean runs. */
const GAPS = [1, 3, 7, 21, 60];

/** A clean run waits longer each time. A slip starts the line again. */
export function afterRun(prev: LineProgress | undefined, clean: boolean, now: number): LineProgress {
  if (!clean) return { level: 0, due: now };
  // Repeating a line early is fine, but doesn't count as remembering it for longer.
  if (prev && prev.level > 0 && prev.due > now) return prev;
  const level = (prev?.level ?? 0) + 1;
  return { level, due: now + GAPS[Math.min(level, GAPS.length) - 1] * DAY };
}

export function lineState(p: LineProgress | undefined, now: number): LineState {
  if (!p || p.level === 0) return 'new';
  return p.due <= now ? 'due' : 'learned';
}

/** Where to start: a line due again, else the first not learned, else the first. */
export function nextLine(ids: string[], progress: OpeningProgress, now: number): number {
  const states = ids.map((id) => lineState(progress[id], now));
  const due = states.indexOf('due');
  return due >= 0 ? due : Math.max(0, states.indexOf('new'));
}

const valid = (p: unknown): p is LineProgress =>
  typeof p === 'object' && p !== null && Number.isFinite((p as LineProgress).level) && Number.isFinite((p as LineProgress).due);

export function readProgress(): OpeningProgress {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(KEY) ?? '{}');
    if (typeof saved !== 'object' || saved === null) return {};
    return Object.fromEntries(Object.entries(saved).filter(([, p]) => valid(p)));
  } catch {
    return {};
  }
}

/** Reads first, so a second tab's progress is kept. */
export function saveRun(id: string, clean: boolean): OpeningProgress {
  const progress = readProgress();
  const next = { ...progress, [id]: afterRun(progress[id], clean, Date.now()) };
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    /* storage disabled: progress lasts until the page closes */
  }
  return next;
}
