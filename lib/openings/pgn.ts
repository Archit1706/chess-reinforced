/**
 * Opening lines out of pasted PGN. chess.js reads only the main line of a game, and
 * openings live in the variations, so this reads the text itself and leaves the rules
 * to chess.js. Pure.
 */
import { Chess } from 'chess.js';
import type { WrittenLine } from './replay';
import { numbered, numberedFrom } from './types';

/** Enough for a big opening file, while a phone still reads it in a moment. */
const MAX_MOVES_READ = 4000;
export const MAX_TEXT = 200_000;
export const MAX_LINES = 40;
/** Moves of each side. */
export const MAX_LINE_MOVES = 30;
const MAX_NOTE = 280;
const MAX_NAME = 60;
/** A line needs a move to remember after the opening has begun. */
const MIN_PLIES = 3;

interface Node {
  san: string;
  note?: string;
  /** The position it is played in, without move counters. */
  before: string;
  next: Node[];
}

export interface PgnGame {
  title?: string;
  opening?: string;
  side?: 'w' | 'b';
  first: Node[];
}

/** Something the reader can fix in their text. */
export class PgnError extends Error {}

const TOKEN = /\{[^}]*\}|;[^\n]*|\[\s*(\w+)\s+"((?:[^"\\]|\\.)*)"\s*\]|[()]|\$\d+|[^\s(){};]+/g;
const RESULT = /^(1-0|0-1|1\/2-1\/2|½-½|\*)$/;
const NULL_MOVE = /^(--|Z0|null|0000|@@@@)$/;

const position = (fen: string) => fen.split(' ').slice(0, 4).join(' ');
const shorten = (text: string, max: number) => (text.length > max ? `${text.slice(0, max - 1).trimEnd()}…` : text);

/** Without the arrows and clock times other sites put in comments. */
const comment = (raw: string) =>
  shorten(raw.replace(/\[%[^\]]*\]/g, '').replace(/[{}]/g, '').replace(/\s+/g, ' ').trim(), MAX_NOTE);

function describe(tags: Map<string, string>): Omit<PgnGame, 'first'> {
  const tag = (name: string) => {
    const value = tags.get(name)?.trim();
    return value && !/^\?+$/.test(value) ? value : undefined;
  };
  const event = tag('Event');
  const study = /\/study\//.test(`${tag('Site')} ${tag('ChapterURL')}`) ? event : undefined;
  const colon = study?.indexOf(': ') ?? -1;
  const white = tag('White');
  const black = tag('Black');
  const orientation = tag('Orientation')?.toLowerCase();
  return {
    title: tag('ChapterName') ?? (colon > 0 ? study!.slice(colon + 2) : white && black ? `${white} – ${black}` : undefined),
    opening: tag('StudyName') ?? (study ? (colon > 0 ? study.slice(0, colon) : study) : tag('Opening')),
    side: orientation === 'white' ? 'w' : orientation === 'black' ? 'b' : undefined,
  };
}

interface Cursor {
  chess: Chess;
  /** Where the next move goes. */
  next: Node[];
  last: Node | null;
  /** What a variation of the last move starts from. */
  back: { fen: string; next: Node[] } | null;
  /** After a null move, nothing in this variation can be played. */
  dead: boolean;
}

/** Move numbers, "$1", "+-", "=", "N" and other marks between the moves. */
const isMark = (san: string) => !/[a-h][1-8]|O-O|--|Z0|null|@@|[A-Za-z]{2}/.test(san) || san === 'e.p.';

const startFen = new Chess().fen();
const start = (next: Node[]): Cursor => ({ chess: new Chess(), next, last: null, back: null, dead: false });

/** Every game in the text, as trees of moves. `skipped` counts games that don't start at move one. */
export function readPgn(text: string): { games: PgnGame[]; skipped: number } {
  if (text.length > MAX_TEXT) throw new PgnError('That is too much text at once. Paste one opening at a time.');
  const games: PgnGame[] = [];
  let skipped = 0;
  let read = 0;
  let tags = new Map<string, string>();
  let roots: Node[] = [];
  let at = start(roots);
  /** Where each open variation goes back to. */
  let outer: Cursor[] = [];
  /** A comment before the first move of a variation. */
  let pending = '';
  let begun = false;

  const end = () => {
    if (roots.length > 0) games.push({ ...describe(tags), first: roots });
    tags = new Map();
    roots = [];
    at = start(roots);
    outer = [];
    pending = '';
    begun = false;
  };

  for (const [token, name, value] of text.matchAll(TOKEN)) {
    if (name) {
      if (begun) end();
      tags.set(name, value.replace(/\\(.)/g, '$1'));
      continue;
    }
    if (token[0] === '{' || token[0] === ';') {
      const said = comment(token.slice(1));
      if (!said || at.dead) continue;
      if (at.last) at.last.note = shorten([at.last.note, said].filter(Boolean).join(' '), MAX_NOTE);
      else if (outer.length > 0) pending = said;
      continue;
    }
    if (token === '(') {
      outer.push(at);
      const { back, dead } = at;
      at = { chess: new Chess(back?.fen), next: back?.next ?? [], last: null, back: null, dead: dead || !back };
      continue;
    }
    if (token === ')') {
      at = outer.pop() ?? at;
      pending = '';
      continue;
    }
    if (RESULT.test(token)) {
      if (outer.length === 0) end();
      continue;
    }
    // "1." again starts another line, so several can be pasted without headers.
    if (/^1\.(?!\.)/.test(token) && outer.length === 0 && begun) end();

    const san = token
      .replace(/^\d+(\.+|…)/, '')
      .replace(/^(\.+|…)/, '')
      .replace(/[!?]+$/, '')
      .replace(/^[0O]-[0O](-[0O])?/, (castle) => castle.replace(/0/g, 'O'));
    if (isMark(san)) continue;
    if (!begun) {
      begun = true;
      const fen = tags.get('FEN');
      if (fen && position(fen) !== position(startFen)) {
        skipped++;
        at.dead = true;
      }
    }
    if (at.dead) continue;
    if (NULL_MOVE.test(san)) {
      at.dead = true;
      continue;
    }

    if (++read > MAX_MOVES_READ) throw new PgnError('That is a lot of moves. Paste one opening at a time.');
    const before = at.chess.fen();
    let played: string;
    try {
      played = at.chess.move(san).san;
    } catch {
      const word = shorten(token, 20);
      if (!at.last && outer.length === 0) throw new PgnError(`“${word}” isn’t a move White can start with. Paste only the moves, such as 1. e4 e5 2. Nf3.`);
      const after = at.last ? ` after ${at.last.san}` : '';
      throw new PgnError(`“${word}” isn’t a legal move${after}, at move ${before.split(' ')[5]}${outer.length > 0 ? ' in a variation' : ''}.`);
    }
    let node = at.next.find((n) => n.san === played);
    if (!node) {
      node = { san: played, before: position(before), next: [] };
      at.next.push(node);
    }
    if (pending) node.note ??= pending;
    pending = '';
    at = { ...at, back: { fen: before, next: at.next }, next: node.next, last: node };
  }
  end();
  return { games, skipped };
}

/** The reader's side: said in the file, or the one that has a single answer where the other has several. */
export function guessSide(games: PgnGame[]): 'w' | 'b' {
  const said = games.find((g) => g.side)?.side;
  if (said) return said;
  if (games.length === 0) return 'w';
  const choices = [0, 0];
  const count = (nodes: Node[], ply: number) => {
    choices[ply % 2] += Math.max(0, nodes.length - 1);
    for (const n of nodes) count(n.next, ply + 1);
  };
  // Separate games branch from each other too.
  const merged = (lists: Node[][], ply: number) => {
    const bySan = new Map<string, Node[][]>();
    for (const n of lists.flat()) bySan.set(n.san, [...(bySan.get(n.san) ?? []), n.next]);
    choices[ply % 2] += Math.max(0, bySan.size - 1);
    for (const next of bySan.values()) {
      if (next.length > 1) merged(next, ply + 1);
      else count(next[0], ply + 1);
    }
  };
  merged(games.map((g) => g.first), 0);
  if (choices[0] !== choices[1]) return choices[0] < choices[1] ? 'w' : 'b';
  let plies = 0;
  for (let n = games[0]?.first[0]; n; n = n.next[0]) plies++;
  return plies % 2 === 1 ? 'w' : 'b';
}

/** Short, the same for the same moves: a line keeps its progress when the rest is edited. */
function hash(text: string): string {
  let a = 0xdeadbeef;
  let b = 0x41c6ce57;
  for (let i = 0; i < text.length; i++) {
    const c = text.charCodeAt(i);
    a = Math.imul(a ^ c, 2654435761);
    b = Math.imul(b ^ c, 1597334677);
  }
  a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909);
  b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909);
  return (4294967296 * (2097151 & b) + (a >>> 0)).toString(36);
}

export interface Imported {
  lines: WrittenLine[];
  /** The reader's own second choices, such as "3.Bb5 (3.Bc4 is kept)". */
  leftOut: string[];
  /** Lines beyond the limit. */
  tooMany: number;
}

/**
 * One line per way the opponent can go. The reader has one move to remember in each
 * position, so where the text gives several, the first one counts.
 */
export function toLines(games: PgnGame[], side: 'w' | 'b', maxMoves = MAX_LINE_MOVES): Imported {
  const mine = side === 'w' ? 0 : 1;
  const answers = new Map<string, string>();
  const leftOut = new Set<string>();
  const found: { path: Node[]; title?: string }[] = [];

  const keep = (path: Node[], title?: string) => {
    const line = path.length % 2 === mine ? path.slice(0, -1) : path; // ends on the reader's move
    if (line.length >= MIN_PLIES) found.push({ path: line, title });
  };
  const walk = (nodes: Node[], path: Node[], title?: string) => {
    if (nodes.length === 0 || path.length >= maxMoves * 2) return keep(path, title);
    let went = false;
    for (const n of nodes) {
      if (path.length % 2 === mine) {
        const answer = answers.get(n.before) ?? n.san;
        answers.set(n.before, answer);
        if (answer !== n.san) {
          leftOut.add(`${numberedFrom(path.length, [n])} (${numberedFrom(path.length, [{ san: answer }])} is kept)`);
          continue;
        }
      }
      went = true;
      walk(n.next, [...path, n], title);
    }
    if (!went) keep(path, title);
  };
  for (const g of games) walk(g.first, [], g.title);

  const text = (path: Node[]) => path.map((n) => n.san).join(' ');
  const starts = new Set(found.flatMap(({ path }) => path.slice(0, -1).map((_, i) => text(path.slice(0, i + 1)))));
  const seen = new Set<string>();
  const named = new Set<string>();
  const lines: WrittenLine[] = [];
  const kept: string[][] = [];
  for (const { path, title } of found) {
    const sans = text(path);
    if (starts.has(sans) || seen.has(sans)) continue;
    seen.add(sans);
    // Named after the move that sets it apart from the lines before it.
    let shared = 0;
    for (const other of kept) {
      let i = 0;
      while (i < path.length && other[i] === path[i].san) i++;
      shared = Math.max(shared, i);
    }
    const apart = numberedFrom(shared, [path[shared] ?? path[path.length - 1]]);
    const ownTitle = title && !named.has(title) ? title : undefined;
    if (title) named.add(title);
    kept.push(path.map((n) => n.san));
    lines.push({
      id: hash(sans),
      name: shorten(ownTitle ?? (kept.length === 1 ? 'Main line' : `With ${apart}`), MAX_NAME),
      moves: path.map((n) => (n.note ? `${n.san} {${n.note}}` : n.san)).join(' '),
      plan: '',
    });
  }
  return { lines: lines.slice(0, MAX_LINES), leftOut: [...leftOut], tooMany: Math.max(0, lines.length - MAX_LINES) };
}

/** The longest line of moves in the text, in moves of each side. A whole game is far longer than an opening. */
export function longest(games: PgnGame[]): number {
  const depth = (nodes: Node[]): number => (nodes.length ? 1 + Math.max(...nodes.map((n) => depth(n.next))) : 0);
  return Math.ceil(Math.max(0, ...games.map((g) => depth(g.first))) / 2);
}

/** The lines as PGN: for editing, and for taking them elsewhere. */
export function toPgn(opening: { name: string; side: 'w' | 'b'; lines: WrittenLine[] }): string {
  const quote = (s: string) => s.replace(/[\\"]/g, '\\$&');
  return opening.lines
    .map((line) => {
      let ply = 0;
      const moves = Array.from(line.moves.matchAll(/\{[^}]*\}|\S+/g), ([t]) =>
        t[0] === '{' ? t : ply++ % 2 === 0 ? `${(ply + 1) / 2}. ${t}` : t
      );
      return `[Event "${quote(opening.name)}"]\n[StudyName "${quote(opening.name)}"]\n[ChapterName "${quote(line.name)}"]\n[Orientation "${opening.side === 'w' ? 'white' : 'black'}"]\n\n${moves.join(' ')} *\n`;
    })
    .join('\n');
}
