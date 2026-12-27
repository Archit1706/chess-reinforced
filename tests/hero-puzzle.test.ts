import { describe, expect, it } from 'vitest';
import { Chess } from 'chess.js';
import { famousGames } from '@/prisma/content/famous-games';
import { HERO_FEN, HERO_SOLUTION, heroMovesFrom, tryHeroMove } from '@/lib/hero-puzzle';

describe('landing page puzzle', () => {
  it('has exactly one mate, and it is the advertised solution', () => {
    const mates = new Chess(HERO_FEN).moves({ verbose: true }).filter((m) => m.san.endsWith('#'));
    expect(mates.map((m) => [m.from, m.to])).toEqual([[HERO_SOLUTION.from, HERO_SOLUTION.to]]);
    expect(tryHeroMove('d1', 'd8')).toMatchObject({ kind: 'solved', san: 'Rd8#' });
  });

  it('tells wrong moves from illegal ones', () => {
    expect(tryHeroMove('d1', 'd7')).toMatchObject({ kind: 'wrong', san: 'Rd7' });
    expect(tryHeroMove('d1', 'h8').kind).toBe('illegal');
    expect(tryHeroMove('e8', 'e7').kind).toBe('illegal');
    expect(heroMovesFrom('d1')).toContain('d8');
    expect(heroMovesFrom('e8')).toEqual([]);
  });

  it('really is the end of the Opera Game we link to', () => {
    const opera = famousGames.find((g) => g.pgn.includes('Rd8#'));
    expect(opera).toBeDefined();
    const game = new Chess();
    game.loadPgn(opera!.pgn);
    game.undo();
    expect(game.fen().split(' ')[0]).toBe(HERO_FEN.split(' ')[0]);
  });
});
