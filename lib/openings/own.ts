/** The reader's own openings: their shape, and this browser's copy. Pure, apart from localStorage. */
import { MAX_LINE_MOVES, MAX_LINES } from './pgn';
import { lineId, replayLines, type WrittenLine } from './replay';
import type { PracticeLine, TrainerMove } from './types';

export interface OwnOpening {
  /** "my-" and 12 random letters. No opening of the site may start with "my-". */
  slug: string;
  name: string;
  side: 'w' | 'b';
  lines: WrittenLine[];
  /** When it was last changed. The latest version wins when two browsers disagree. */
  at: number;
  /** Kept, without its lines, so that other browsers delete it too. */
  deleted?: boolean;
}
/** `unsent`: the account doesn't have this version yet. */
export type StoredOpening = OwnOpening & { unsent?: boolean };

export const MAX_OPENINGS = 30;
export const MAX_NAME = 60;
const MAX_MOVES_TEXT = 12_000;
/** All lines of one opening together, so that an account's openings fit in one request. */
const MAX_OPENING_TEXT = 100_000;
const SLUG = /^my-[0-9a-z]{12}$/;
const LINE = /^[0-9a-z]{1,13}$/;

export const isOwnLine = (id: string) => {
  const [slug, line, more] = id.split('/');
  return more === undefined && SLUG.test(slug) && LINE.test(line ?? '');
};

export function newSlug(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(12));
  return `my-${Array.from(bytes, (b) => (b % 36).toString(36)).join('')}`;
}

const text = (v: unknown, max: number): v is string => typeof v === 'string' && v.length <= max;

/** An opening from storage or a request, or null if it isn't one. */
export function cleanOpening(value: unknown): OwnOpening | null {
  if (typeof value !== 'object' || value === null) return null;
  const { slug, name, side, lines, at, deleted } = value as Record<string, unknown>;
  if (typeof slug !== 'string' || !SLUG.test(slug)) return null;
  if (typeof at !== 'number' || !Number.isFinite(at)) return null;
  if (deleted === true) return { slug, name: '', side: 'w', lines: [], at, deleted };
  if (!text(name, MAX_NAME) || !name.trim() || (side !== 'w' && side !== 'b')) return null;
  if (!Array.isArray(lines) || lines.length === 0 || lines.length > MAX_LINES) return null;
  const clean: WrittenLine[] = [];
  for (const line of lines) {
    const l = (line ?? {}) as Record<string, unknown>;
    if (!text(l.id, 13) || !LINE.test(l.id) || !text(l.name, MAX_NAME) || !text(l.moves, MAX_MOVES_TEXT)) return null;
    clean.push({ id: l.id, name: l.name, moves: l.moves, plan: '' });
  }
  if (clean.reduce((sum, l) => sum + l.moves.length, 0) > MAX_OPENING_TEXT) return null;
  return { slug, name, side, lines: clean, at };
}

export const ownLineIds = (openings: OwnOpening[]) =>
  openings.flatMap((o) => o.lines.map((l) => lineId(o.slug, l.id)));

/** A comment on the opponent's move is read with the reader's next move: the reply itself is over in a moment. */
function moveNotes(moves: TrainerMove[], side: 'w' | 'b'): TrainerMove[] {
  const mine = side === 'w' ? 0 : 1;
  return moves.map((m, i) => {
    if (i % 2 !== mine) return { ...m, note: undefined };
    const reply = moves[i - 1];
    if (!reply?.note) return m;
    return { ...m, note: `${reply.san}: ${reply.note}${m.note ? ` ${m.san}: ${m.note}` : ''}` };
  });
}

const replayed = new WeakMap<OwnOpening, PracticeLine[]>();

/** Ready for the board. A line that can't be read is left out rather than breaking the rest. */
export function ownLines(opening: OwnOpening): PracticeLine[] {
  let lines = replayed.get(opening);
  if (!lines) {
    const read = (written: WrittenLine[]) => {
      try {
        return replayLines(opening.slug, opening.side, written);
      } catch {
        return [];
      }
    };
    const all = read(opening.lines);
    lines = (all.length > 0 ? all : opening.lines.flatMap((l) => read([l])))
      .filter((l) => l.moves.length > 2 && l.moves.length <= MAX_LINE_MOVES * 2)
      // Their own choice from the first move on, so leaving it early is a slip too.
      .map((l) => ({ ...l, moves: moveNotes(l.moves, opening.side), plan: 'It comes back later for a repeat.', opening: opening.name, side: opening.side, definedAt: 2 }));
    replayed.set(opening, lines);
  }
  return lines;
}

const KEY = 'chess-own-openings';
const GUEST = 'guest';
const keyFor = (owner: string) => (owner === GUEST ? KEY : `${KEY}:${owner}`);

function read(owner: string): StoredOpening[] {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(keyFor(owner)) ?? '[]');
    if (!Array.isArray(saved)) return [];
    return saved.flatMap((o) => {
      const clean = cleanOpening(o);
      return clean ? [{ ...clean, ...(o.unsent === true && { unsent: true }) }] : [];
    });
  } catch {
    return [];
  }
}

/** False when storage is disabled or full. */
export function writeOwn(owner: string, openings: StoredOpening[]): boolean {
  try {
    localStorage.setItem(keyFor(owner), JSON.stringify(openings));
    return true;
  } catch {
    return false;
  }
}

/** What this browser has, deleted ones included. A guest's openings move into the account at sign-in. */
export function readOwn(owner: string): StoredOpening[] {
  const own = read(owner);
  if (owner === GUEST) return own;
  const guest = read(GUEST).filter((o) => !o.deleted && !own.some((mine) => mine.slug === o.slug));
  if (guest.length === 0) return own;
  const all = [...own, ...guest.map((o) => ({ ...o, unsent: true }))];
  if (writeOwn(owner, all)) {
    try {
      localStorage.removeItem(KEY);
    } catch {
      /* the next read does the same again */
    }
  }
  return all;
}

/** Take in the account's openings. One changed here since `sent` was sent stays unsent. */
export function mergeOwn(local: StoredOpening[], server: OwnOpening[], sent: OwnOpening[]): StoredOpening[] {
  const merged = new Map(local.map((o) => [o.slug, o]));
  const settled = new Set(sent.filter((s) => merged.get(s.slug)?.at === s.at).map((s) => s.slug));
  for (const o of server) {
    const mine = merged.get(o.slug);
    if (!mine || settled.has(o.slug) || o.at > mine.at || (o.at === mine.at && mine.unsent)) merged.set(o.slug, o);
  }
  // One that was sent but isn't in the answer was refused. It stays here, and stays unsent.
  return [...merged.values()];
}
