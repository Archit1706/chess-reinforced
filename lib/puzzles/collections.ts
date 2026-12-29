/**
 * Puzzle sets for the themed pages (/puzzles/mate-in-1 and so on), picked from the
 * bundled Lichess sample at build time. Server-only: it reads the CSV from disk.
 */
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { Chess } from 'chess.js';
import { numberedLine } from '@/lib/lessons/line';
import { isHeaderRow, parseLichessCsvRow } from './lichess';
import { puzzleThemes } from '@/prisma/content/puzzle-themes';
import type { NormalizedPuzzle } from './types';

export interface CollectionPuzzle extends NormalizedPuzzle {
  sideToMove: 'White' | 'Black';
  /** The solution as numbered SAN, for the answer list. */
  answer: string;
}

const SET_SIZE = 15;

export const puzzleThemePath = (slug: string) => `/puzzles/${slug}`;
export const findPuzzleTheme = (slug: string) => puzzleThemes.find((t) => t.slug === slug) ?? null;

let sample: { puzzle: NormalizedPuzzle; plays: number }[] | null = null;

function loadSample() {
  sample ??= readFileSync(path.join(process.cwd(), 'prisma/data/puzzles.sample.csv'), 'utf8')
    .split('\n')
    .filter((row) => row.trim() && !isHeaderRow(row))
    .flatMap((row) => {
      const puzzle = parseLichessCsvRow(row);
      return puzzle ? [{ puzzle, plays: Number(row.split(',')[6]) || 0 }] : [];
    });
  return sample;
}

/** The board accepts one answer, so skip mate-in-1 positions that have two. */
function hasOneAnswer({ fen, moves }: NormalizedPuzzle): boolean {
  if (moves.length > 1) return true;
  return new Chess(fen).moves().filter((m) => m.endsWith('#')).length <= 1;
}

/** The most-played puzzles of any kind, for use offline. */
export function popularPuzzles(count: number): NormalizedPuzzle[] {
  return loadSample()
    .filter(({ puzzle }) => hasOneAnswer(puzzle))
    .sort((a, b) => b.plays - a.plays)
    .slice(0, count)
    .map(({ puzzle }) => puzzle);
}

/** The most-played puzzles with this Lichess theme, easiest first. */
export function puzzlesForTheme(theme: string): CollectionPuzzle[] {
  return loadSample()
    .filter(({ puzzle }) => puzzle.themes.includes(theme) && hasOneAnswer(puzzle))
    .sort((a, b) => b.plays - a.plays)
    .slice(0, SET_SIZE)
    .map(({ puzzle }) => ({
      ...puzzle,
      sideToMove: puzzle.fen.split(' ')[1] === 'b' ? ('Black' as const) : ('White' as const),
      answer: numberedLine(puzzle.fen, puzzle.moves).join(' '),
    }))
    .sort((a, b) => a.rating - b.rating);
}
