/**
 * Content integrity: lessons, demos, study games and the bundled puzzles are
 * hand-written data, and one illegal move silently breaks a board for readers.
 * Everything here is replayed through chess.js.
 */
import { readFileSync } from 'node:fs';
import { Chess } from 'chess.js';
import { describe, expect, it } from 'vitest';
import { parseChessBlock, parseQuizBlock } from '@/lib/lessons/blocks';
import { parseLichessCsvRow } from '@/lib/puzzles/lichess';
import { guides } from '@/prisma/content/guides';
import { famousGames } from '@/prisma/content/famous-games';
import { modules } from '@/prisma/content/lessons';
import { lessonPractice } from '@/prisma/content/lesson-practice';
import { puzzleThemes } from '@/prisma/content/puzzle-themes';
import { practiceFor } from '@/lib/lessons/practice';

const lessons = modules.flatMap((m) => m.lessons);
// Guides use the same boards and quizzes, so they get the same checks.
const documents = [...lessons, ...guides];

function fencedBlocks(markdown: string, lang: string): string[] {
  const pattern = new RegExp('^```' + lang + '\\n([\\s\\S]*?)^```', 'gm');
  return Array.from(markdown.matchAll(pattern), (match) => match[1]);
}

/** Apply a SAN or UCI move the same way the lesson boards do. */
function play(game: Chess, move: string): boolean {
  try {
    game.move(move);
    return true;
  } catch {
    try {
      game.move({ from: move.slice(0, 2), to: move.slice(2, 4), promotion: move[4] ?? 'q' });
      return /^[a-h][1-8][a-h][1-8][qrbn]?$/.test(move);
    } catch {
      return false;
    }
  }
}

describe('lesson curriculum', () => {
  it('has unique module and lesson slugs', () => {
    for (const slugs of [modules.map((m) => m.slug), lessons.map((l) => l.slug)]) {
      expect(new Set(slugs).size).toBe(slugs.length);
    }
  });

  it('is actually scanning the embedded boards', () => {
    const count = lessons.flatMap((l) => fencedBlocks(l.content, 'chess')).length;
    expect(count).toBeGreaterThan(100);
  });

  it('accepts every mating move in a find-the-mate challenge', () => {
    const rejected: string[] = [];
    for (const lesson of documents) {
      for (const block of fencedBlocks(lesson.content, 'chess').map(parseChessBlock)) {
        if (!block.solution?.some((m) => m.endsWith('#'))) continue;
        const game = block.fen ? new Chess(block.fen) : new Chess();
        const accepted = new Set(block.solution.map((m) => m.replace(/[+#]/g, '')));
        for (const move of game.moves({ verbose: true })) {
          const san = move.san.replace(/[+#]/g, '');
          if (move.san.endsWith('#') && !accepted.has(san) && !accepted.has(move.lan)) {
            rejected.push(`${lesson.slug}: ${move.san} (${block.fen})`);
          }
        }
      }
    }
    expect(rejected).toEqual([]);
  });

  describe.each(documents.map((l) => [l.slug, l.content] as const))('%s', (_slug, content) => {
    it('has playable chess blocks', () => {
      for (const body of fencedBlocks(content, 'chess')) {
        const block = parseChessBlock(body);
        const start = () => (block.fen ? new Chess(block.fen) : new Chess());
        expect(start, body).not.toThrow();

        const line = start();
        for (const move of block.moves ?? []) {
          expect(play(line, move), `illegal move ${move} in\n${body}`).toBe(true);
        }

        // A challenge line starts and ends with the reader's move.
        if (block.line) {
          const game = start();
          for (const move of block.line) {
            expect(play(game, move), `illegal move ${move} in\n${body}`).toBe(true);
          }
          expect(block.line.length % 2, `the line ends on the board's move:\n${body}`).toBe(1);
          expect(game.isCheckmate(), `mate mark is wrong in\n${body}`).toBe(block.line.at(-1)!.endsWith('#'));
        }

        // A comment on a wrong move is useless if that move is illegal or right.
        const right = (block.line?.slice(0, 1) ?? block.solution ?? []).map((m) => m.replace(/[+#]/g, ''));
        for (const move of Object.keys(block.wrong ?? {})) {
          expect(play(start(), move), `illegal wrong move ${move} in\n${body}`).toBe(true);
          expect(right, body).not.toContain(move.replace(/[+#]/g, ''));
        }

        if (/^(target|wrong):/m.test(body)) {
          expect(block.target ?? block.wrong, `unreadable target or wrong:\n${body}`).toBeDefined();
        }

        // Every accepted answer of a challenge must be legal from the start.
        for (const move of block.solution ?? []) {
          const game = start();
          expect(play(game, move), `illegal solution ${move} in\n${body}`).toBe(true);
          if (move.endsWith('#')) {
            expect(game.isCheckmate(), `${move} is not mate in\n${body}`).toBe(true);
          }
        }
      }
    });

    it('starts every interactive board in a playable position', () => {
      for (const body of fencedBlocks(content, 'chess')) {
        const block = parseChessBlock(body);
        if (!block.interactive || !block.fen) continue;
        const game = new Chess(block.fen);
        const dead = game.isCheckmate() || game.isStalemate();
        expect(dead, `already over:\n${body}`).toBe(false);

        // The side that just moved can't still be in check.
        const fields = block.fen.split(' ');
        fields[1] = fields[1] === 'w' ? 'b' : 'w';
        fields[3] = '-';
        expect(new Chess(fields.join(' ')).inCheck(), `illegal start:\n${body}`).toBe(false);
      }
    });

    it('has well-formed quizzes', () => {
      for (const body of fencedBlocks(content, 'quiz')) {
        expect(parseQuizBlock(body), body).not.toBeNull();
      }
    });
  });
});

describe('lesson practice', () => {
  it.each(Object.keys(lessonPractice))('%s has puzzles its text does not give away', (slug) => {
    const lesson = lessons.find((l) => l.slug === slug);
    expect(lesson).toBeDefined();
    const puzzles = practiceFor(slug);
    expect(puzzles.length).toBeGreaterThan(1);
    for (const p of puzzles) {
      expect(lesson!.content.includes(p.fen.split(' ').slice(0, 2).join(' ')), p.id).toBe(false);
    }
  });

  it('links only to puzzle sets that exist', () => {
    const themes = puzzleThemes.map((t) => t.slug);
    for (const { more } of Object.values(lessonPractice)) if (more) expect(themes).toContain(more);
  });
});

describe('study games', () => {
  it.each(famousGames.map((g) => [g.id, g] as const))('%s replays to its result', (_id, g) => {
    const game = new Chess();
    game.loadPgn(g.pgn);
    expect(game.history().length).toBeGreaterThan(0);
    if (game.isCheckmate()) {
      expect(g.result).toBe(game.turn() === 'w' ? '0-1' : '1-0');
    }
  });
});

describe('bundled Lichess puzzles', () => {
  it('all parse and have a fully legal solution', () => {
    const rows = readFileSync('prisma/data/puzzles.sample.csv', 'utf8')
      .split('\n')
      .filter((row) => row.trim() && !row.startsWith('PuzzleId'));
    expect(rows.length).toBeGreaterThan(0);

    for (const row of rows) {
      const puzzle = parseLichessCsvRow(row);
      expect(puzzle, row).not.toBeNull();
      const game = new Chess(puzzle!.fen);
      for (const move of puzzle!.moves) {
        expect(play(game, move), `${puzzle!.id}: illegal move ${move}`).toBe(true);
      }
    }
  });
});
