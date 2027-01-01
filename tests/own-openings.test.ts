import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Chess } from 'chess.js';
import { openings, practiceLines } from '@/lib/openings/lines';
import { cleanOpening, isOwnLine, mergeOwn, newSlug, ownLines, readOwn, writeOwn, type OwnOpening } from '@/lib/openings/own';
import { parseOpenings } from '@/lib/openings/own-repository';
import { guessSide, MAX_LINES, readPgn, toLines, toPgn } from '@/lib/openings/pgn';
import { parseLines } from '@/lib/openings/repository';
import { answeredBy, buildCards } from '@/lib/openings/timed';
import { checkGame, movesOf, openingBook } from '@/lib/openings/check-game';
import { linePath } from '@/lib/openings/types';
import { useOwnOpeningsStore } from '@/store/own-openings-store';
import { useUserStore } from '@/store/user-store';

const plain = (moves: string) => moves.replace(/\s*\{[^}]*\}/g, '');
const read = (pgn: string, side: 'w' | 'b' = 'w') => toLines(readPgn(pgn).games, side);
const moves = (pgn: string, side: 'w' | 'b' = 'w') => read(pgn, side).lines.map((l) => plain(l.moves));

describe('reading PGN', () => {
  it('makes a line of every reply, ending on the reader’s move', () => {
    expect(moves('1. e4 e5 (1... c5 2. Nf3 d6 (2... Nc6 3. d4) 3. d4 cxd4) 2. Nf3 Nc6 3. Bb5 a6')).toEqual([
      'e4 e5 Nf3 Nc6 Bb5', 'e4 c5 Nf3 d6 d4', 'e4 c5 Nf3 Nc6 d4',
    ]);
  });

  it('keeps comments and drops clocks, arrows, marks and results', () => {
    const { lines } = read('1.e4!? $1 { [%clk 0:10:00] [%cal Ge2e4] Best\nby test. } e5 2.Nf3 ; attacks e5\n Nc6 += 3.Bb5!! 1-0');
    expect(lines.map((l) => l.moves)).toEqual(['e4 {Best by test.} e5 Nf3 {attacks e5} Nc6 Bb5']);
    expect(moves('1. e4 e5 2. Nf3 Nc6 3. Bc4 Bc5 4. 0-0 *')).toEqual(['e4 e5 Nf3 Nc6 Bc4 Bc5 O-O']);
  });

  it('takes several games, with or without headers, and names lines after chapters', () => {
    const study = `[Event "Black: Against e4"]\n[Site "https://lichess.org/study/abc/def"]\n[Orientation "black"]\n\n1. e4 c6 2. d4 d5 3. Nc3 dxe4 *\n\n[Event "Black: Advance"]\n[Site "https://lichess.org/study/abc/ghi"]\n\n1. e4 c6 2. d4 d5 3. e5 Bf5 *`;
    const { games } = readPgn(study);
    expect(games.map((g) => [g.opening, g.title])).toEqual([['Black', 'Against e4'], ['Black', 'Advance']]);
    expect(guessSide(games)).toBe('b');
    expect(toLines(games, 'b').lines.map((l) => l.name)).toEqual(['Against e4', 'Advance']);
    expect(moves('1. e4 e5 2. Nf3\n1. e4 c5 2. Nc3')).toEqual(['e4 e5 Nf3', 'e4 c5 Nc3']);
  });

  it('gives the reader one move per position and says what it left out', () => {
    const { lines, leftOut } = read('1. e4 e5 2. Nf3 (2. Nc3 Nf6 3. f4) 2... Nc6 3. Bb5');
    expect(lines.map((l) => l.moves)).toEqual(['e4 e5 Nf3 Nc6 Bb5']);
    expect(leftOut).toEqual(['2.Nc3 (2.Nf3 is kept)']);
    // The same position by another move order.
    expect(read('1. d4 d5 2. c4 e6 3. Nc3\n1. d4 e6 2. c4 d5 3. Nf3').leftOut).toEqual(['3.Nf3 (3.Nc3 is kept)']);
  });

  it('keeps the main line when its variation comes later in the text', () => {
    expect(moves('1. e4 e5 2. Nf3 d6 (2... Nc6 3. Bc4) 3. d4')[0]).toBe('e4 e5 Nf3 d6 d4');
  });

  it('guesses the side with a single answer', () => {
    expect(guessSide(readPgn('1. e4 c5 (1... e5 2. Nf3) 2. Nf3').games)).toBe('w');
    expect(guessSide(readPgn('1. e4 (1. d4 d5) 1... e5').games)).toBe('b');
    expect(guessSide(readPgn('1. e4 e5\n1. d4 d5').games)).toBe('b');
    expect(guessSide([])).toBe('w');
  });

  it('explains what is wrong', () => {
    expect(() => readPgn('1. e4 e5 2. Nf6')).toThrow('“Nf6” isn’t a legal move after e5, at move 2.');
    expect(() => readPgn('1. e4 e5 (1... Nc4)')).toThrow('in a variation');
    expect(() => readPgn('hello there')).toThrow('isn’t a move White can start with');
    expect(() => readPgn('x'.repeat(300_000))).toThrow('too much');
  });

  it('skips set-up positions and null moves without losing the next game', () => {
    const fen = '[FEN "8/8/8/8/8/4k3/4p3/4K3 w - - 0 1"]\n\n1. Kd1 Kd3\n\n[Event "x"]\n\n1. e4 e5 2. Nf3 (2. -- Nc6 3. junk) Nc6 3. Bb5';
    const { games, skipped } = readPgn(fen);
    expect(skipped).toBe(1);
    expect(toLines(games, 'w').lines.map((l) => l.moves)).toEqual(['e4 e5 Nf3 Nc6 Bb5']);
  });

  it('never throws anything but an explanation, and finishes, on damaged text', () => {
    const whole = openings.map((o) => toPgn({ name: o.name, side: o.side, lines: openings[0].lines })).join('\n').slice(0, 3000);
    for (let i = 0; i < whole.length; i += 37) {
      for (const text of [whole.slice(i), whole.slice(0, i), `${whole.slice(0, i)}(${whole.slice(i + 5)}`]) {
        try {
          toLines(readPgn(text).games, 'w');
        } catch (e) {
          expect((e as Error).constructor.name).toBe('PgnError');
        }
      }
    }
  });

  it('limits lines and length', () => {
    const texts: string[] = [];
    for (const reply of new Chess('rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1').moves()) {
      const game = new Chess();
      for (const san of ['e4', reply, 'Nc3']) game.move(san);
      for (const next of game.moves()) {
        game.move(next);
        texts.push(`1. e4 ${reply} 2. Nc3 ${next} 3. ${game.moves()[0]}`);
        game.undo();
      }
    }
    const { lines, tooMany } = read(texts.join('\n'));
    expect(lines).toHaveLength(MAX_LINES);
    expect(tooMany).toBe(texts.length - MAX_LINES);
    const [short] = toLines(readPgn('1. e4 e5 2. Nf3 Nc6 3. Bb5 a6 4. Ba4').games, 'w', 2).lines;
    expect(short.moves).toBe('e4 e5 Nf3');
  });

  it('survives a round trip through PGN with the same ids', () => {
    for (const o of openings) {
      const first = toLines(readPgn(toPgn(o)).games, o.side);
      expect(first.lines.map((l) => plain(l.moves)), o.slug).toEqual(o.lines.map((l) => plain(l.moves)));
      expect(first.lines.map((l) => l.name)).toEqual(o.lines.map((l) => l.name));
      expect(first.leftOut).toEqual([]);
      const again = readPgn(toPgn({ ...o, lines: first.lines }));
      expect(toLines(again.games, o.side).lines).toEqual(first.lines);
      expect(guessSide(again.games)).toBe(o.side);
      expect(again.games[0].opening).toBe(o.name);
    }
  });
});

const make = (pgn: string, side: 'w' | 'b' = 'w', at = 1): OwnOpening => ({
  slug: newSlug(), name: 'Mine', side, lines: read(pgn, side).lines, at,
});

describe('own openings', () => {
  it('become lines for the trainer, with the opponent’s comments moved to the answer', () => {
    const [line] = ownLines(make('1. e4 e5 {Solid.} 2. Nf3 {Attack.} Nc6 3. Bb5'));
    expect(line.moves[1].note).toBeUndefined();
    expect(line.moves[2].note).toBe('e5: Solid. Nf3: Attack.');
    expect(isOwnLine(line.id)).toBe(true);
    expect(linePath(line.id)).toMatch(/^\/openings\/mine\?opening=my-[0-9a-z]{12}&line=[0-9a-z]+$/);
    expect(openings.some((o) => o.slug.startsWith('my-') || o.slug === 'mine')).toBe(false);
  });

  it('survive damaged moves', () => {
    const o = make('1. e4 e5 2. Nf3\n1. e4 c5 2. Nc3');
    o.lines[0].moves = 'e4 Ke5 {';
    expect(ownLines({ ...o })).toHaveLength(1);
  });

  it('accept only what the page could have made', () => {
    const o = make('1. e4 e5 2. Nf3');
    expect(cleanOpening(o)).toEqual(o);
    for (const bad of [null, 5, { ...o, slug: 'italian-game' }, { ...o, side: 'x' }, { ...o, name: ' ' }, { ...o, lines: [] },
      { ...o, lines: [{ ...o.lines[0], id: '../x' }] }, { ...o, at: 'now' }, { ...o, lines: [{ ...o.lines[0], moves: 'x'.repeat(20_000) }] }]) {
      expect(cleanOpening(bad)).toBeNull();
    }
    expect(parseOpenings([o, o, null, { ...o, at: 1e18 }], 500)).toEqual([{ ...o, at: 500 }]);
    expect(parseOpenings('x')).toEqual([]);
    const id = `${o.slug}/${o.lines[0].id}`;
    expect(parseLines([{ id, level: 1, due: 9, at: 9 }], 100)).toHaveLength(1);
    expect(parseLines([{ id: `${id}/x`, level: 1, due: 9, at: 9 }], 100)).toEqual([]);
  });

  it('count in the timed drill, where either opening’s move is right', () => {
    const own = ownLines(make('1. e4 e5 2. Nf3 Nc6 3. Bc4 Bc5 4. b4'));
    const cards = [...buildCards(own), ...buildCards(practiceLines())];
    const italian = cards.find((c) => c.opening === 'Italian Game' && c.last.san === 'Bc5' && c.ply === 6)!;
    expect(answeredBy(cards, italian, 'b2', 'b4')?.opening).toBe('Mine');
    expect(answeredBy(cards, italian, italian.from, italian.to)).toBe(italian);
    expect(answeredBy(cards, italian, 'a2', 'a3')).toBeUndefined();
  });

  it('come first when a saved game is checked', () => {
    const lines = [...ownLines(make('1. e4 e5 2. Nf3 Nc6 3. d4 exd4 4. Bc4')), ...practiceLines()];
    const check = checkGame(movesOf('1. e4 e5 2. Nf3 Nc6 3. a3'), 'w', openingBook(lines, 'w'));
    expect(check).toMatchObject({ kind: 'slip', line: { opening: 'Mine' }, wanted: { san: 'd4' } });
  });
});

describe('storage and sync', () => {
  beforeEach(() => localStorage.clear());

  it('moves a guest’s openings into the account, once', () => {
    const [a, b, gone] = [make('1. e4 e5 2. Nf3'), make('1. d4 d5 2. c4'), { ...make('1. c4 e5 2. g3'), deleted: true, lines: [] }];
    writeOwn('guest', [a, gone]);
    writeOwn('anna', [b]);
    expect(readOwn('anna')).toEqual([b, { ...a, unsent: true }]);
    expect(readOwn('guest')).toEqual([]);
    expect(readOwn('anna')).toHaveLength(2);
    localStorage.setItem('chess-own-openings', '{oops');
    expect(readOwn('guest')).toEqual([]);
  });

  it('lets the latest version win and keeps a change made meanwhile', () => {
    const base = make('1. e4 e5 2. Nf3');
    const o = (n: string, at: number, unsent = true) => ({ ...base, slug: `my-${n.repeat(12)}`, name: n, at, ...(unsent && { unsent }) });
    const server = (n: string, at: number, name = n): OwnOpening => ({ ...o(n, at, false), name });
    const merged = mergeOwn(
      [o('a', 10), o('b', 30), o('c', 5), o('d', 5, false)],
      [server('a', 10), server('b', 20), server('d', 9, 'renamed'), server('e', 1)],
      [server('a', 10), server('b', 20), server('c', 5)]
    );
    expect(merged.map((m) => [m.name, m.at, m.unsent ?? false])).toEqual([
      ['a', 10, false], ['b', 30, true], ['c', 5, true], ['renamed', 9, false], ['e', 1, false],
    ]);
  });

  describe('store', () => {
    let status = 200;
    let bodies: { owner: string; openings: OwnOpening[] }[];
    const account = new Map<string, OwnOpening>();
    const store = () => useOwnOpeningsStore.getState();
    const unsent = () => readOwn('anna').filter((o) => o.unsent);

    beforeEach(() => {
      status = 200;
      bodies = [];
      account.clear();
      vi.stubGlobal('fetch', async (_: string, init?: RequestInit) => {
        if (!init?.method) return new Response('{}', { status: 401 });
        const body = JSON.parse(String(init.body));
        bodies.push(body);
        if (status !== 200) return new Response('{}', { status });
        for (const o of parseOpenings(body.openings)) account.set(o.slug, o);
        return new Response(JSON.stringify({ openings: [...account.values()] }));
      });
      useUserStore.setState({ user: { id: 'anna' } as never, sessionKnown: true });
      store().refresh();
    });
    afterEach(() => vi.unstubAllGlobals());

    it('keeps an opening until the account has it, then changes and deletes it there', async () => {
      status = 503; // the table isn't there yet
      const o = make('1. e4 e5 2. Nf3');
      expect(store().save(o)).toBe(true);
      expect(await store().sync()).toBe(false);
      expect(unsent()).toHaveLength(1);
      status = 200;
      expect(await store().sync({ onlyUnsent: true })).toBe(true);
      expect(unsent()).toHaveLength(0);
      expect(store().openings[0].unsent).toBeUndefined();
      store().save({ ...o, name: 'Changed' });
      await store().sync();
      expect(account.get(o.slug)?.name).toBe('Changed');
      store().remove(o.slug);
      expect(store().openings).toEqual([]);
      await store().sync();
      expect(account.get(o.slug)?.deleted).toBe(true);
      expect(store().openings).toEqual([]);
    });

    it('shows what another browser added, and sends nothing for guests', async () => {
      const o = make('1. d4 d5 2. c4');
      account.set(o.slug, o);
      await store().sync();
      expect(store().openings.map((x) => x.slug)).toEqual([o.slug]);
      const calls = bodies.length;
      useUserStore.setState({ user: { id: 'guest' } as never });
      store().refresh();
      expect(store().openings).toEqual([]);
      store().save(make('1. e4 e5 2. Nf3'));
      await store().sync();
      expect(bodies).toHaveLength(calls);
    });
  });
});
