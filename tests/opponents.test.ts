import { Chess } from 'chess.js';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { banterLine } from '@/lib/banter';
import { getLocalBestMove } from '@/lib/local-engine';
import {
  bestWins,
  OPPONENT_IDS,
  opponentFromType,
  opponentName,
  OPPONENTS,
  opponentType,
  savedOpponentName,
} from '@/lib/opponents/cast';
import { BOOK, bookMove, localTaste, pickStyled, positionKey } from '@/lib/opponents/style';
import type { MoveAnalysis } from '@/types/chess';

const START = new Chess().fen();
const none = new Set<string>();
const after = (...moves: string[]) => {
  const g = new Chess();
  moves.forEach((m) => g.move(m));
  return g.fen();
};
const line = (move: string, evaluation: number, mate?: number): MoveAnalysis => ({ move, evaluation, mate, depth: 10, pv: [move] });

afterEach(() => vi.restoreAllMocks());

describe('the cast', () => {
  it('has everyone once, with words that fit', () => {
    expect(OPPONENTS.map((o) => o.id)).toEqual([...OPPONENT_IDS]);
    expect(new Set(OPPONENTS.map((o) => o.piece)).size).toBe(OPPONENTS.length);
    for (const o of OPPONENTS) expect(o.style.length, o.id).toBeLessThanOrEqual(28);
  });

  it('is remembered by a saved game', () => {
    for (const id of OPPONENT_IDS) {
      expect(opponentFromType(opponentType(id))).toBe(id);
      expect(opponentType(id).length).toBeLessThanOrEqual(32);
    }
    expect(['computer', 'computer:blaze', 'computer:gone', 'puzzle'].map(savedOpponentName)).toEqual([
      'Computer', 'Blaze', 'Computer', 'Computer',
    ]);
    expect(opponentName('classic', 800)).toBe('Rookie Bot');
    expect(opponentName('blaze', 800)).toBe('Blaze');
  });

  it('knows the highest level each was beaten at', () => {
    const game = (type: string, opponentElo: number | null, outcome: string) => ({ opponentType: type, opponentElo, outcome });
    expect(
      bestWins([
        game('computer:blaze', 800, 'win'),
        game('computer:blaze', 1200, 'win'),
        game('computer:blaze', 1500, 'loss'),
        game('computer', 800, 'win'),
        game('computer:gallop', null, 'win'),
      ])
    ).toEqual({ blaze: 1200, classic: 800 });
  });

  it('speaks with its own voice, and the shared one for the rest', () => {
    const blaze = OPPONENTS.find((o) => o.id === 'blaze')!;
    expect(blaze.voice!.start).toContain(banterLine({ type: 'start' }, 0, blaze.voice).text);
    expect(banterLine({ type: 'undo' }, 0, blaze.voice)).toEqual(banterLine({ type: 'undo' }, 0));
    for (const o of OPPONENTS) {
      for (const type of ['blunder', 'playerCapture', 'computerCapture'] as const) {
        expect(banterLine({ type, piece: 'n' }, 0, o.voice).text, o.id).not.toMatch(/[{}]/);
      }
    }
  });
});

describe('favourite openings', () => {
  it.each(OPPONENT_IDS)('%s knows only legal lines', (id) => {
    for (const side of [BOOK[id].w, BOOK[id].b]) for (const l of side) expect(() => after(...l.split(' ')), l).not.toThrow();
  });

  it('are followed while the game does', () => {
    expect(bookMove('blaze', START, 0)).toBe('e2e4');
    expect(bookMove('blaze', after('e4', 'e5'), 0.99)).toBe('f2f4');
    expect(bookMove('duchess', after('e4', 'e5'), 1)).toBe('d1h5');
    expect(bookMove('blaze', after('e4', 'e5', 'f4', 'h5'), 0)).toBeNull();
    expect(bookMove('classic', START, 0)).toBeNull();
  });
});

describe('taste', () => {
  // The queens can come off, or White can check.
  const fen = '3qk3/5ppp/8/8/8/8/5PPP/3QK2R w K - 0 20';

  it('chooses among moves that are about as good', () => {
    const lines = [line('d1d8', 10), line('d1e2', 0), line('h2h4', -10)];
    expect(pickStyled('barter', fen, 'h2h4', lines, none)).toBe('d1d8');
    expect(pickStyled('blaze', fen, 'd1d8', lines, none)).toBe('d1e2');
    expect(pickStyled('trample', fen, 'd1d8', lines, none)).toBe('h2h4');
    expect(pickStyled('classic', fen, 'd1e2', lines, none)).toBe('d1e2');
  });

  it('never gives up much for it, or plays far above its level', () => {
    expect(pickStyled('barter', fen, 'h2h4', [line('h2h4', 100), line('d1d8', 0)], none)).toBe('h2h4');
    expect(pickStyled('barter', fen, 'h2h4', [line('d1d8', 300), line('h2h4', 0)], none)).toBe('h2h4');
  });

  it('leaves mates and unscored moves alone', () => {
    expect(pickStyled('barter', fen, 'h2h4', [line('h2h4', 0, 3), line('d1d8', 0)], none)).toBe('h2h4');
    expect(pickStyled('barter', fen, 'h2h3', [line('d1d8', 0)], none)).toBe('h2h3');
  });

  it('doesn’t go back to an earlier position for it', () => {
    const g = new Chess(fen);
    g.move('Qxd8+');
    const lines = [line('d1d8', 0), line('h2h4', 0)];
    expect(pickStyled('barter', fen, 'h2h4', lines, none)).toBe('d1d8');
    expect(pickStyled('duchess', fen, 'h2h4', [line('d1e2', 0), line('h2h4', 0)], none)).toBe('d1e2');
    const seen = new Set([positionKey(new Chess(fen).moves({ verbose: true }).find((m) => m.lan === 'd1e2')!.after)]);
    expect(pickStyled('duchess', fen, 'h2h4', [line('d1e2', 0), line('h2h4', 0)], seen)).toBe('h2h4');
  });

  it('also guides the built-in engine, within the rules', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0.9); // no random mistake
    expect(getLocalBestMove(fen, 1200, localTaste('barter', fen, none))).toBe('d1d8');
    for (const id of OPPONENT_IDS) {
      const g = new Chess(after('e4', 'e5', 'Nf3'));
      expect(() => g.move(getLocalBestMove(g.fen(), 800, localTaste(id, g.fen(), none))!), id).not.toThrow();
    }
  });
});
