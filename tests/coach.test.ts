import { describe, expect, it } from 'vitest';
import { Chess, type Move } from 'chess.js';
import { analyzeGame, mateIn, type Evaluation } from '@/lib/analysis';
import { factsOf } from '@/lib/coach/facts';
import { DEFAULT_COACH, isWorthStopping, LEVELS, levelFor, resolveCoach, type CoachLevel } from '@/lib/coach/settings';
import { explain, isMoment, sayMove, type Voice } from '@/lib/coach/speak';
import { summarize } from '@/lib/coach/summary';
import { THEMES, themeOf } from '@/lib/coach/themes';
import { catalog, lessonPath } from '@/lib/lessons/catalog';
import { findPuzzleTheme } from '@/lib/puzzles/collections';

/** The engine's view of a position: score for the side to move, and its line in SAN. */
type Reply = [cp: number, ...line: string[]];
const MATE = 100_000;

/** `replies[i]` is the engine's view before move i; the last one is after the final move. */
async function review(start: string | undefined, sans: string[], replies: Reply[]) {
  const game = new Chess(start);
  const fens = [game.fen(), ...sans.map((san) => (game.move(san), game.fen()))];
  const moves = game.history({ verbose: true });
  const evaluate = async (fen: string): Promise<Evaluation> => {
    const [cp, ...line] = replies[fens.indexOf(fen)];
    const at = new Chess(fen);
    const pv = line.map((san) => at.move(san)).map((m) => `${m.from}${m.to}${m.promotion ?? ''}`);
    return { cp, bestMove: pv[0], pv };
  };
  const analysis = await analyzeGame(moves, { startFen: start, evaluate });
  return { analysis, facts: factsOf(analysis) };
}

const voice = (level: CoachLevel = 'improving', you: Voice['you'] = 'w', changes = {}): Voice => ({
  level,
  you,
  style: { ...LEVELS[level].style, ...changes },
});
const text = (e: ReturnType<typeof explain>) => [e.title, ...e.why, ...e.better].join(' ');

describe('what went wrong', () => {
  it('sees a piece put where it can be taken', async () => {
    const { facts } = await review('4k3/8/3p4/8/8/5N2/8/4K3 w - - 0 1', ['Ne5'], [[250, 'Ke2'], [150, 'dxe5', 'Kf2']]);
    expect(facts[0].harm).toMatchObject({ kind: 'material', what: 'a knight', cause: 'moved-into' });
    expect(themeOf(facts[0])).toBe('hanging');
    expect(text(explain(facts[0], voice('beginner')))).toContain('pawn takes the knight on e5');
  });

  it('sees a guard walking off', async () => {
    const loose = await review('4k3/8/8/3r4/8/8/3N4/3R3K w - - 0 1', ['Rb1'], [[250, 'Kg2'], [200, 'Rxd2', 'Kg1']]);
    expect(loose.facts[0].harm).toMatchObject({ what: 'a knight', cause: 'unguarded' });
    expect(themeOf(loose.facts[0])).toBe('guard');
  });

  it('names a fork and what it hits', async () => {
    const fork = await review('r3k3/7p/8/3N4/8/8/8/1K6 b - - 0 1', ['h5'], [[200, 'Kd7'], [300, 'Nc7+', 'Kd7', 'Nxa8', 'Kd6']]);
    const [f] = fork.facts;
    expect(f.harm).toMatchObject({ what: 'a rook', motif: { kind: 'fork' } });
    const e = explain(f, voice('improving', 'b'));
    expect(text(e)).toContain('the knight attacks your king and your rook on a8 at the same time');
    expect(e.terms.map((t) => t.term)).toEqual(['fork']);
    expect(e.line).toBe('1...h5 2.Nc7+ Kd7 3.Nxa8');
  });

  it('tells a back-rank mate, and what stops it', async () => {
    const { facts } = await review('3r2k1/8/8/8/8/8/P4PPP/3R2K1 w - - 0 1', ['Rb1'], [[0, 'Rxd8+'], [MATE - 2, 'Rd1+', 'Rxd1']]);
    expect(facts[0].harm).toMatchObject({ kind: 'mate', moves: 2 });
    const { facts: real } = await review('3r2k1/8/8/8/8/8/PR3PPP/6K1 w - - 0 1', ['a3'], [[0, 'h3'], [MATE - 1, 'Rd1#']]);
    expect(real[0].harm).toMatchObject({ kind: 'mate', moves: 1, motif: { shape: 'back-rank' } });
    expect(themeOf(real[0])).toBe('back-rank');
    const e = explain(real[0], voice());
    expect(e.title).toBe('This allows checkmate next move');
    expect(e.better.join(' ')).toContain('It stops the checkmate.');
  });

  it('does not call a promoted pawn a lost queen', async () => {
    const seen = await review('8/P6k/8/8/8/8/6K1/1r6 b - - 0 1', ['Kg7'], [[200, 'Ra1'], [500, 'a8=Q']]);
    expect(seen.facts[0].harm).toEqual({ kind: 'promotion' });
    expect(text(explain(seen.facts[0], voice()))).not.toMatch(/queen/);
  });

  it('blames the piece that falls, not the first pawn taken', async () => {
    const start = 'r1b1kb1r/1pp1n1pp/p4p2/1n1Np3/7N/P2Q1P2/RPP3PP/2B1KB1R b Kk - 0 16';
    const { facts } = await review(start, ['Nxa3'], [[-530, 'Nxd5', 'Qxd5'], [1060, 'Nxc7+', 'Kf7', 'Qb3+', 'Nd5', 'Qxd5+', 'Ke7']]);
    expect(facts[0].harm).toMatchObject({ what: 'a knight' });
    expect(facts[0].harm).not.toHaveProperty('motif.kind', 'capture');
    expect(text(explain(facts[0], voice()))).toContain('It leads to Qxd5+');
  });
});

describe('what was missed', () => {
  it('points out a mate in an already won game, without a grade', async () => {
    const { facts } = await review('7k/8/6K1/8/8/8/8/Q7 w - - 0 1', ['Qb1'], [[MATE - 1, 'Qa8#'], [-1500, 'Kg8']]);
    expect(facts[0].analyzed.classification).toBe('best');
    expect(explain(facts[0], voice()).title).toBe('There was a checkmate here');
    expect(isMoment(facts[0], voice())).toBe(true);
    expect(isMoment(facts[0], voice('improving', 'b'))).toBe(false);
  });

  it('knows a piece that was not taken back', async () => {
    const { facts } = await review('6k1/8/5n2/3p4/4N3/8/8/3QK3 b - - 0 1', ['Nxe4', 'Qf3'], [[-300, 'Nxe4', 'Qd4'], [-300, 'Qd4'], [350, 'Nd6']]);
    expect(facts[0].found).toMatchObject({ what: 'a knight', retake: false });
    const back = await review('4k3/8/5n2/3B4/8/2N5/8/4K3 b - - 0 1', ['Nxd5', 'Kd2'], [[0, 'Nxd5', 'Nxd5', 'Kd7'], [0, 'Nxd5', 'Kd7'], [300, 'Nxc3', 'Kxc3', 'Kd7']]);
    expect(back.facts[1].missed).toMatchObject({ kind: 'material', what: 'a knight', retake: true });
    expect(explain(back.facts[1], voice()).title).toBe('You could have taken back');
    expect(['retake', 'hanging']).toContain(themeOf(back.facts[1]));
  });

  it('praises finding it', async () => {
    const { facts } = await review('r3k3/7p/8/3N4/8/8/8/1K6 w - - 0 1', ['Nc7+'], [[300, 'Nc7+', 'Kd7', 'Nxa8', 'Kd6'], [-300, 'Kd7', 'Nxa8', 'Kd6']]);
    expect(facts[0].found).toMatchObject({ what: 'a rook' });
    expect(explain(facts[0], voice()).title).toBe('Well spotted');
    expect(explain(facts[0], voice('club')).title).toBe('The best move');
  });
});

describe('how it is said', () => {
  const play = (fen: string | undefined, san: string) => new Chess(fen).move(san) as Move;

  it('reads moves out in words', () => {
    expect(sayMove(play(undefined, 'Nf3'), true)).toBe('knight to f3');
    expect(sayMove(play(undefined, 'Nf3'), false)).toBe('Nf3');
    expect(sayMove(play('4k3/8/8/8/8/8/8/4K2R w K - 0 1', 'O-O'), true)).toBe('castling kingside');
    expect(sayMove(play('1r5k/P7/8/8/8/8/8/K7 w - - 0 1', 'axb8=Q+'), true)).toBe('pawn takes the rook on b8, becoming a queen with check');
  });

  it('changes with the level', async () => {
    const { facts } = await review('r3k3/7p/8/3N4/8/8/8/1K6 b - - 0 1', ['h5'], [[200, 'Kd7'], [300, 'Nc7+', 'Kd7', 'Nxa8', 'Kd6']]);
    const beginner = explain(facts[0], voice('beginner', 'b'));
    const advanced = explain(facts[0], voice('advanced', 'b'));
    expect(beginner.line).toBeUndefined();
    expect(text(beginner)).not.toMatch(/Nc7/);
    expect(text(beginner)).not.toContain('Score');
    expect(advanced.terms).toEqual([]);
    expect(advanced.tip).toBeUndefined();
    // Scores are from White's side, like the rest of the review.
    expect(text(advanced)).toContain('Score: −2.0 before, +3.0 after.');
  });

  it('says White and Black when nobody is "you"', async () => {
    const { facts } = await review('r3k3/7p/8/3N4/8/8/8/1K6 b - - 0 1', ['h5'], [[200, 'Kd7'], [300, 'Nc7+', 'Kd7', 'Nxa8', 'Kd6']]);
    expect(text(explain(facts[0], voice('improving', null)))).toContain("Black's king and Black's rook on a8");
    expect(text(explain(facts[0], voice('improving', null)))).not.toMatch(/\byour?\b/i);
  });

  it('claims nothing about losses without the engine', async () => {
    const game = new Chess();
    game.move('h4');
    game.move('e5');
    const analysis = await analyzeGame(game.history({ verbose: true }), { evaluate: async (fen) => ({ cp: fen.includes(' b ') ? 150 : 0 }) });
    const e = explain(factsOf(analysis)[0], voice());
    expect(text(e)).not.toMatch(/lost|loses/i);
    expect(e.better).toEqual([]);
  });
});

describe('settings', () => {
  it('follows the rating until a level is chosen, and keeps single changes', () => {
    expect([800, 1200, 1700, 2100].map(levelFor)).toEqual(['beginner', 'improving', 'club', 'advanced']);
    expect(resolveCoach(DEFAULT_COACH, 1700).level).toBe('club');
    const mine = resolveCoach({ level: 'advanced', changes: { moves: 'words' } }, 800);
    expect(mine.level).toBe('advanced');
    expect(mine.style).toEqual({ ...LEVELS.advanced.style, moves: 'words' });
  });

  it('survives a level it does not know', () => {
    expect(resolveCoach({ level: 'wizard' as CoachLevel, changes: {} }, 800).level).toBe('beginner');
  });

  it('stops only at slips of the chosen size', () => {
    expect(isWorthStopping('mistake', 'blunder')).toBe(false);
    expect(isWorthStopping('mistake', 'mistake')).toBe(true);
    expect(isWorthStopping('good', 'inaccuracy')).toBe(false);
  });
});

describe('summary', () => {
  it('finds the turning point and what to work on', async () => {
    const { facts, analysis } = await review('r3k3/7p/8/3N4/8/8/8/1K6 b - - 0 1', ['h5', 'Nc7+'], [[200, 'Kd7'], [300, 'Nc7+', 'Kd7', 'Nxa8', 'Kd6'], [-300, 'Kd7', 'Nxa8', 'Kd6']]);
    const black = summarize(facts, analysis, 'b', 'mistake');
    expect(black.turning?.move.san).toBe('h5');
    expect(black.habits).toEqual([{ theme: 'fork', plies: [1] }]);
    const white = summarize(facts, analysis, 'w', 'mistake');
    expect(white.habits).toEqual([]);
    expect(white.finds.map((f) => f.move.san)).toEqual(['Nc7+']);
  });

  it('sends players only to pages that exist', () => {
    const lessons = new Set(catalog.flatMap((m) => m.lessons.map((l) => lessonPath(m.slug, l.slug))));
    for (const { href } of Object.values(THEMES).flatMap((t) => t.links)) {
      const puzzle = href.match(/^\/puzzles\/(.+)$/)?.[1];
      expect(puzzle ? !!findPuzzleTheme(puzzle) : ['/openings', '/endgames'].includes(href) || lessons.has(href), href).toBe(true);
    }
  });
});

it('reads mates back from a score', () => {
  expect([MATE - 3, -MATE + 2, 500, MATE].map(mateIn)).toEqual([3, -2, null, 0]);
});
