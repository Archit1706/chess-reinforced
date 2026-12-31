import { describe, expect, it } from 'vitest';
import { Chess } from 'chess.js';
import { numberedFrom } from '@/lib/openings/types';
import { judge, type Reply } from '@/lib/openings/verdict';

/** Ask about `wrong` instead of `book` after `before`. Scores are the opponent's. */
async function ask(before: string, wrong: string, book: string, theirs: Reply | null, bookReply: Reply) {
  const game = new Chess();
  const fens = [game.fen()];
  for (const san of before.split(' ').filter(Boolean)) {
    game.move(san);
    fens.push(game.fen());
  }
  const fen = fens.at(-1)!;
  const played = new Chess(fen).move(wrong);
  const bookFen = new Chess(fen).move(book).after;
  return judge(
    { since: fens.at(-2) ?? fen, fen, move: { from: played.from, to: played.to, promotion: played.promotion }, bookFen },
    async (f) => (f === bookFen ? bookReply : theirs)
  );
}
const even = { cp: -30, pv: ['g8f6', 'd2d3'] };
const sans = (v: Awaited<ReturnType<typeof ask>>) => v?.line.map((m) => m.san).join(' ');

describe('judging a move off the line', () => {
  it('accepts a move that is about as good', async () => {
    const v = await ask('e4 e5 Nf3 Nc6', 'Bb5', 'Bc4', { cp: -20, pv: ['g8f6'] }, even);
    expect(v).toMatchObject({ kind: 'fine' });
  });

  it('names what is lost and stops once it is on the board', async () => {
    const v = await ask('e4 e5 Nf3 Nc6', 'Nxe5', 'Bc4', { cp: 350, pv: ['c6e5', 'd2d4', 'e5g6', 'b1c3'] }, even);
    expect(v).toMatchObject({ kind: 'bad', loses: 'a knight for a pawn' });
    expect(sans(v)).toBe('Nxe5 Nxe5');
  });

  it('counts a recapture that was missed', async () => {
    const v = await ask('e4 e5 Nf3 Nc6 d4 exd4', 'a3', 'Nxd4', { cp: 95, pv: ['f8c5', 'b2b4', 'c5b6'] }, { cp: -30, pv: ['g8f6', 'b1c3'] });
    expect(v).toMatchObject({ kind: 'bad', loses: 'a pawn' });
  });

  it('claims no material from a half-finished exchange', async () => {
    const v = await ask('e4 e5 Nf3 Nc6', 'Bb5', 'Bc4', { cp: 200, pv: ['a7a6', 'b5c6'] }, even);
    expect(v?.loses).toBeUndefined();
    expect(v?.kind).toBe('bad');
  });

  it('calls a smaller slip weaker, and a missed win too', async () => {
    expect((await ask('e4 e5', 'a3', 'Nf3', { cp: 60, pv: ['g8f6', 'b1c3'] }, even))?.kind).toBe('weaker');
    const missed = await ask('e4 e5', 'Nc3', 'Nf3', { cp: -200, pv: ['g8f6'] }, { cp: 0, mate: -2, pv: ['e8e7'] });
    expect(missed?.kind).toBe('weaker');
  });

  it('warns about checkmate', async () => {
    const v = await ask('f3 e5', 'g4', 'e4', { cp: 0, mate: 1, pv: ['d8h4'] }, even);
    expect(v).toMatchObject({ kind: 'bad', allowsMate: true });
    expect(sans(v)).toBe('g4 Qh4#');
  });

  it('says nothing without an engine', async () => {
    expect(await ask('e4 e5', 'a3', 'Nf3', null, even)).toBeNull();
  });

  it('numbers moves from the middle of a game', () => {
    const moves = [{ san: 'Nxe4' }, { san: 'Nxe4' }, { san: 'd5' }];
    expect(numberedFrom(5, moves)).toBe('3...Nxe4 4.Nxe4 d5');
    expect(numberedFrom(4, moves)).toBe('3.Nxe4 Nxe4 4.d5');
  });
});
