/**
 * The timed drill: single positions from the opening lines, answered against the
 * clock. Pure, apart from localStorage. The browser imports it, so no opening texts here.
 */
import type { Square } from 'chess.js';
import type { PracticeLine } from './types';

/** A position where the reader is to move, and the move the lines play there. */
export interface Card {
  /** Every line that passes through it. The first is the one to go back to. */
  lines: string[];
  opening: string;
  side: 'w' | 'b';
  /** Moves of both sides before it. */
  ply: number;
  fen: string;
  /** What the opponent just played. */
  last: { san: string; from: Square; to: Square };
  san: string;
  from: Square;
  to: Square;
  note?: string;
}

export interface Answer {
  card: Card;
  right: boolean;
  /** What was played instead. */
  played?: string;
  ms: number;
}

/** Positions with the move counters left out, so that lines meeting again count as one. */
const key = (fen: string) => fen.split(' ').slice(0, 4).join(' ');

/** One card per position, from where a game can only be this opening. */
export function buildCards(lines: PracticeLine[]): Card[] {
  const cards = new Map<string, Card>();
  for (const line of lines) {
    const first = line.side === 'w' ? 0 : 1;
    line.moves.forEach((m, i) => {
      if (i % 2 !== first || i < line.definedAt) return;
      const last = line.moves[i - 1];
      const id = `${line.id.split('/')[0]}|${key(last.fen)}`;
      const known = cards.get(id);
      if (known) {
        known.lines.push(line.id);
        return;
      }
      cards.set(id, {
        lines: [line.id],
        opening: line.opening,
        side: line.side,
        ply: i,
        fen: last.fen,
        last: { san: last.san, from: last.from, to: last.to },
        san: m.san,
        from: m.from,
        to: m.to,
        note: m.note,
      });
    });
  }
  return [...cards.values()];
}

/**
 * The card a move answers, if it is right. A reader's own opening may play something else
 * than another one in the same position, and then both are right.
 */
export const answeredBy = (pool: Card[], card: Card, from: Square, to: Square): Card | undefined =>
  [card, ...pool].find((c) => c.from === from && c.to === to && key(c.fen) === key(card.fen));

/** The positions of some lines only. */
export function cardsFor(cards: Card[], lineIds: Iterable<string>): Card[] {
  const wanted = new Set(lineIds);
  return cards.flatMap((c) => {
    const lines = c.lines.filter((id) => wanted.has(id));
    return lines.length > 0 ? [{ ...c, lines }] : [];
  });
}

export function shuffle<T>(items: T[], rand: () => number): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/** How many positions later a missed one is asked again. */
const AGAIN_AFTER = 3;

/** What is asked after `queue[0]`: a missed card comes back soon, and an empty queue is dealt again. */
export function advance(queue: Card[], pool: Card[], right: boolean, rand: () => number): Card[] {
  const [card, ...rest] = queue;
  if (!right) rest.splice(AGAIN_AFTER, 0, card);
  // Only the card just asked is left, or nothing at all.
  if (rest.every((c) => c === card)) {
    const others = shuffle(pool.filter((c) => c !== card), rand);
    return [...others, card];
  }
  return rest;
}

/** From here on, a right answer was slow enough to look at again. */
export const SLOW_MS = 6000;
const MAX_LISTED = 8;

/** What to look at after a round: each missed position once, then the slowest right ones. */
export function toReview(answers: Answer[]): Answer[] {
  const seen = new Set<Card>();
  const once = (a: Answer) => !seen.has(a.card) && Boolean(seen.add(a.card));
  const missed = answers.filter((a) => !a.right).filter(once);
  const slow = answers
    .filter((a) => a.right && a.ms >= SLOW_MS)
    .sort((a, b) => b.ms - a.ms)
    .filter(once);
  return [...missed, ...slow].slice(0, MAX_LISTED);
}

export function summary(answers: Answer[]) {
  const right = answers.filter((a) => a.right);
  return {
    right: right.length,
    missed: answers.length - right.length,
    /** Average seconds for a right answer, or null without one. */
    pace: right.length > 0 ? right.reduce((sum, a) => sum + a.ms, 0) / right.length / 1000 : null,
  };
}

const BEST_KEY = 'chess-openings-timed';
/** Rounds are only comparable with the same positions and the same time. */
const bestId = (pool: string, seconds: number) => `${pool}:${seconds}`;

function readBests(): Record<string, unknown> {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(BEST_KEY) ?? '{}');
    return typeof saved === 'object' && saved !== null ? (saved as Record<string, unknown>) : {};
  } catch {
    return {};
  }
}

export function readBest(pool: string, seconds: number): number {
  const best = readBests()[bestId(pool, seconds)];
  return typeof best === 'number' && best > 0 ? best : 0;
}

/** Keeps the score if it is the best so far. */
export function saveBest(pool: string, seconds: number, score: number): void {
  if (score <= readBest(pool, seconds)) return;
  try {
    localStorage.setItem(BEST_KEY, JSON.stringify({ ...readBests(), [bestId(pool, seconds)]: score }));
  } catch {
    /* storage is off or full: the round still counted on screen */
  }
}
