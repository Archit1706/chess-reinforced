/**
 * What is true about a move, read from the board and the engine's lines. No
 * wording here (see speak.ts), so everything the coach claims can be tested.
 */
import { Chess, type Color, type Move, type PieceSymbol, type Square } from 'chess.js';
import { mateIn } from '@/lib/analysis';
import { type Count, count, describe, lossOn, playLine, settle, VALUE, worth } from '@/lib/material';
import type { AnalyzedMove, GameAnalysis } from '@/types/chess';

export interface PieceAt {
  type: PieceSymbol;
  color: Color;
  square: Square;
}

/** How a line wins something. */
export type Motif =
  | { kind: 'mate'; shape?: 'back-rank' | 'smothered' }
  | { kind: 'fork'; by: PieceAt; targets: PieceAt[] }
  | { kind: 'pin' | 'skewer'; by: PieceAt; front: PieceAt; behind: PieceAt }
  | { kind: 'discovered'; by: PieceAt; target: PieceAt }
  | { kind: 'capture'; by: PieceAt; target: PieceAt; free: boolean };

/** Why the piece could be taken. */
export type Cause = 'moved-into' | 'ignored' | 'unguarded' | 'opened';

export type Harm =
  | { kind: 'mate'; moves: number; motif?: Motif }
  | { kind: 'promotion' }
  | { kind: 'material'; what: string; points: number; motif?: Motif; cause?: Cause; /** The capture that costs it, when that isn't the first answer. */ falls?: Move };

export type Missed =
  | { kind: 'mate'; moves: number; motif?: Motif }
  | { kind: 'promotion' }
  | { kind: 'material'; what: string; points: number; motif?: Motif; retake: boolean };

export type Fault = 'same-piece' | 'early-queen' | 'lost-castling' | 'king-pawns' | 'rim-knight' | 'trade-behind';

/** Something a move does. */
export type Aim =
  | { kind: 'castle' | 'develop' | 'centre' | 'retake' | 'open-file' | 'seventh' | 'passed-pawn' | 'promote' | 'king-active' | 'trade-ahead' | 'check' }
  | { kind: 'takes' | 'attack' | 'guard'; piece: PieceAt }
  | { kind: 'save'; type: PieceSymbol }
  | { kind: 'escape' };

export type Phase = 'opening' | 'middlegame' | 'endgame';

export interface Facts {
  /** 1 for White's first move. */
  ply: number;
  move: Move;
  analyzed: AnalyzedMove;
  phase: Phase;
  /** The engine's move, and whether it is the one played. */
  best?: Move;
  isBest: boolean;
  /** The engine's line from before the move, and the move with the answer to it. */
  bestLine: Move[];
  playedLine: Move[];
  /** Moves of `playedLine` after which the damage is on the board. */
  damageAt: number;
  harm?: Harm;
  missed?: Missed;
  /** What the played move wins, when it is the engine's own choice. */
  found?: Missed;
  faults: Fault[];
  /** What the played move does, and what the engine's would have done. */
  merits: Aim[];
  aims: Aim[];
  /** What the opponent's best answer does. */
  answer: Aim[];
  /** The engine's move loses nothing. */
  safe: boolean;
  /** Points of material the played move ends up costing, when the engine gave its line. */
  costs?: number;
}

/** Below this nothing is worth explaining. */
const NOTICEABLE_CP = 30;
const other = (c: Color): Color => (c === 'w' ? 'b' : 'w');
const rankOf = (s: Square) => Number(s[1]);
const fileOf = (s: Square) => s.charCodeAt(0) - 97;
const homeRank = (c: Color) => (c === 'w' ? 1 : 8);

function pieces(game: Chess, color: Color): PieceAt[] {
  return game.board().flatMap((row) => row.flatMap((p) => (p && p.color === color ? [{ type: p.type, color, square: p.square }] : [])));
}
const at = (game: Chess, square: Square): PieceAt | null => {
  const p = game.get(square);
  return p ? { type: p.type, color: p.color, square } : null;
};
const mover = (m: Move): PieceAt => ({ type: m.promotion ?? m.piece, color: m.color, square: m.to });
/** Where the taken piece stood; not the target square en passant. */
const takenFrom = (m: Move): Square => (m.isEnPassant() ? (`${m.to[0]}${m.from[1]}` as Square) : m.to);

const DIRECTIONS: Partial<Record<PieceSymbol, [number, number][]>> = {
  b: [[1, 1], [1, -1], [-1, 1], [-1, -1]],
  r: [[1, 0], [-1, 0], [0, 1], [0, -1]],
};
DIRECTIONS.q = [...DIRECTIONS.b!, ...DIRECTIONS.r!];

/** The first two pieces along each line of a bishop, rook or queen. */
function linedUp(game: Chess, from: PieceAt): [PieceAt, PieceAt][] {
  return (DIRECTIONS[from.type] ?? []).flatMap(([df, dr]) => {
    const found: PieceAt[] = [];
    let [f, r] = [fileOf(from.square) + df, rankOf(from.square) + dr];
    while (f >= 0 && f < 8 && r >= 1 && r <= 8 && found.length < 2) {
      const piece = at(game, `${String.fromCharCode(97 + f)}${r}` as Square);
      if (piece) found.push(piece);
      f += df;
      r += dr;
    }
    return found.length === 2 && found.every((p) => p.color !== from.color) ? [[found[0], found[1]] as [PieceAt, PieceAt]] : [];
  });
}

const price = (p: PieceAt) => (p.type === 'k' ? 100 : VALUE[p.type]);

/** The idea of a line's first move. The line must win something, and carry the idea out. */
export function motifOf(line: Move[]): Motif | undefined {
  const [first] = line;
  if (!first) return undefined;
  const side = first.color;
  const foe = other(side);
  const last = line[line.length - 1];
  if (last.san.includes('#') && last.color === side) {
    const king = pieces(new Chess(last.after), foe).find((p) => p.type === 'k')!;
    const back = rankOf(king.square) === homeRank(foe);
    const piece = last.promotion ?? last.piece;
    if (piece === 'n') return { kind: 'mate', shape: isSmothered(last.after, king) ? 'smothered' : undefined };
    if (back && 'rq'.includes(piece) && rankOf(last.to) === rankOf(king.square)) return { kind: 'mate', shape: 'back-rank' };
    return { kind: 'mate' };
  }

  const before = new Chess(first.before);
  const after = new Chess(first.after);
  const by = mover(first);
  const later = line.slice(1).filter((m) => m.color === side && m.captured);
  const enemies = pieces(after, foe);

  const targets = enemies.filter((p) => {
    if (p.type === 'p' || !after.attackers(p.square, side).includes(by.square)) return false;
    return price(p) > price(by) || after.attackers(p.square, foe).length === 0;
  });
  if (targets.length > 1 && later.some((m) => m.from === by.square && targets.some((t) => t.square === m.to))) {
    return { kind: 'fork', by, targets: targets.sort((a, b) => price(b) - price(a)) };
  }

  for (const target of enemies) {
    if (target.type === 'p') continue;
    for (const square of after.attackers(target.square, side)) {
      if (square === by.square || before.attackers(target.square, side).includes(square)) continue;
      // Uncovered by the move, not moved itself (castling moves two pieces).
      if (before.get(square)?.type !== after.get(square)?.type) continue;
      if (target.type === 'k' || later.some((m) => m.from === square && m.to === target.square)) {
        return { kind: 'discovered', by: at(after, square)!, target };
      }
    }
  }

  for (const [front, behind] of linedUp(after, by)) {
    if (price(behind) > price(front) && later.some((m) => m.to === front.square)) return { kind: 'pin', by, front, behind };
    if (price(front) > price(behind) && later.some((m) => m.from === by.square && m.to === behind.square)) {
      return { kind: 'skewer', by, front, behind };
    }
  }

  if (first.captured) {
    const target = at(before, takenFrom(first))!;
    return { kind: 'capture', by: { ...by, type: first.piece, square: first.from }, target, free: after.attackers(first.to, foe).length === 0 };
  }
  return undefined;
}

function isSmothered(fen: string, king: PieceAt): boolean {
  const game = new Chess(fen);
  for (let df = -1; df <= 1; df++) {
    for (let dr = -1; dr <= 1; dr++) {
      const [f, r] = [fileOf(king.square) + df, rankOf(king.square) + dr];
      if ((!df && !dr) || f < 0 || f > 7 || r < 1 || r > 8) continue;
      if (game.get(`${String.fromCharCode(97 + f)}${r}` as Square)?.color !== king.color) return false;
    }
  }
  return true;
}

/** How the move made this capture possible. */
function causeOf(move: Move, reply: Move): Cause | undefined {
  if (!reply.captured) return undefined;
  const square = takenFrom(reply);
  if (square === move.to) return 'moved-into';
  const before = new Chess(move.before);
  if (before.get(square)?.color !== move.color) return undefined;
  const could = before.attackers(square, reply.color).includes(reply.from);
  if (!could) return reply.from !== move.to ? 'opened' : undefined;
  const guarded = before.attackers(square, move.color).includes(move.from);
  const stillGuarded = new Chess(move.after).attackers(square, move.color).includes(move.to);
  return guarded && !stillGuarded ? 'unguarded' : 'ignored';
}

export function phaseOf(fen: string, ply: number): Phase {
  const heavy = (['w', 'b'] as const).reduce((sum, c) => sum + worth({ ...count(fen, c), p: 0 }), 0);
  if (heavy <= 24) return 'endgame';
  return ply <= 20 ? 'opening' : 'middlegame';
}

const lead = (fen: string, me: Color) => worth(count(fen, me)) - worth(count(fen, other(me)));

function undeveloped(game: Chess, color: Color): number {
  const r = homeRank(color);
  return (['b', 'c', 'f', 'g'] as const).filter((f) => {
    const p = game.get(`${f}${r}` as Square);
    return p?.color === color && p.type === ('bg'.includes(f) ? 'n' : 'b');
  }).length;
}

function isPassed(game: Chess, pawn: PieceAt): boolean {
  const ahead = pawn.color === 'w' ? 1 : -1;
  return !pieces(game, other(pawn.color)).some(
    (p) => p.type === 'p' && Math.abs(fileOf(p.square) - fileOf(pawn.square)) <= 1 && (rankOf(p.square) - rankOf(pawn.square)) * ahead > 0
  );
}

const fromCentre = (s: Square) => Math.max(Math.abs(fileOf(s) - 3.5), Math.abs(rankOf(s) - 4.5));
const inDanger = (game: Chess, p: PieceAt) => {
  const foes = game.attackers(p.square, other(p.color));
  if (foes.length === 0) return false;
  return game.attackers(p.square, p.color).length === 0 || foes.some((s) => price(at(game, s)!) < price(p));
};

/** What a move does, most important first. Each is a plain fact about the board. */
export function aimsOf(move: Move, phase: Phase, previous?: Move): Aim[] {
  const before = new Chess(move.before);
  const after = new Chess(move.after);
  const me = move.color;
  const piece = mover(move);
  const aims: Aim[] = [];

  if (move.promotion) aims.push({ kind: 'promote' });
  if (move.captured) {
    const taken = at(before, takenFrom(move))!;
    const even = VALUE[taken.type] === VALUE[move.piece] || VALUE[taken.type] * VALUE[move.piece] === 9;
    if (previous?.captured && previous.to === move.to) aims.push({ kind: 'retake' });
    else if (even && taken.type !== 'p' && lead(move.before, me) >= 3) aims.push({ kind: 'trade-ahead' });
    else aims.push({ kind: 'takes', piece: taken });
  }
  if (move.isKingsideCastle() || move.isQueensideCastle()) aims.push({ kind: 'castle' });
  if (after.inCheck() && !after.isCheckmate()) aims.push({ kind: 'check' });
  if (before.inCheck()) aims.push({ kind: 'escape' });
  else if (!move.captured && move.piece !== 'k' && inDanger(before, { ...piece, type: move.piece, square: move.from }) && !inDanger(after, piece)) {
    aims.push({ kind: 'save', type: move.piece });
  }
  for (const mine of pieces(after, me)) {
    if (mine.square === move.to || mine.type === 'k' || before.get(mine.square)?.type !== mine.type) continue;
    if (inDanger(before, mine) && !inDanger(after, mine) && after.attackers(mine.square, me).includes(move.to)) {
      aims.push({ kind: 'guard', piece: mine });
      break;
    }
  }
  if (phase === 'opening' && 'nb'.includes(move.piece) && rankOf(move.from) === homeRank(me)) aims.push({ kind: 'develop' });
  if (phase === 'opening' && move.piece === 'p' && !move.captured && ['d4', 'e4', 'd5', 'e5'].includes(move.to)) aims.push({ kind: 'centre' });
  if (move.piece !== 'k') {
    const target = pieces(after, other(me))
      .filter((p) => p.type !== 'k' && p.type !== 'p' && after.attackers(p.square, me).includes(move.to))
      .filter((p) => !before.attackers(p.square, me).includes(move.from) && inDanger(after, p))
      .sort((a, b) => price(b) - price(a))[0];
    if (target && !inDanger(after, piece)) aims.push({ kind: 'attack', piece: target });
  }
  if (move.piece === 'r') {
    const pawns = [...pieces(after, 'w'), ...pieces(after, 'b')].filter((p) => p.type === 'p');
    if (move.from[0] !== move.to[0] && !pawns.some((p) => p.square[0] === move.to[0])) aims.push({ kind: 'open-file' });
    if (rankOf(move.to) === (me === 'w' ? 7 : 2)) aims.push({ kind: 'seventh' });
  }
  if (move.piece === 'p' && !move.promotion && phase !== 'opening' && isPassed(after, piece)) aims.push({ kind: 'passed-pawn' });
  if (move.piece === 'k' && phase === 'endgame' && fromCentre(move.to) < fromCentre(move.from)) aims.push({ kind: 'king-active' });
  return aims;
}

function faultsOf(move: Move, phase: Phase, history: Move[]): Fault[] {
  const before = new Chess(move.before);
  const me = move.color;
  const castled = move.isKingsideCastle() || move.isQueensideCastle();
  const queens = count(move.before, 'w').q > 0 && count(move.before, 'b').q > 0;
  const faults: Fault[] = [];
  if (phase === 'opening' && !move.captured) {
    const waiting = undeveloped(before, me);
    if (move.piece === 'q' && waiting >= 3) faults.push('early-queen');
    const moved = history.some((m) => m.color === me && m.to === move.from && m.piece === move.piece);
    if ('nb'.includes(move.piece) && moved && waiting >= 2) faults.push('same-piece');
  }
  const rights = (fen: string) => (fen.split(' ')[2].match(me === 'w' ? /[KQ]/g : /[kq]/g) ?? []).length;
  if (!castled && queens && move.piece === 'k' && rights(move.before) > 0) faults.push('lost-castling');
  if (move.piece === 'p' && queens && phase !== 'endgame') {
    const king = pieces(before, me).find((p) => p.type === 'k')!.square;
    const tucked = rankOf(king) === homeRank(me) && (fileOf(king) >= 6 || fileOf(king) <= 2);
    const start = me === 'w' ? 2 : 7;
    if (tucked && rankOf(move.from) === start && Math.abs(fileOf(king) - fileOf(move.from)) <= 1) faults.push('king-pawns');
  }
  if (move.piece === 'n' && !move.captured && !move.san.includes('+') && 'ah'.includes(move.to[0]) && phase !== 'endgame') faults.push('rim-knight');
  if (move.captured && move.captured !== 'p' && lead(move.before, me) <= -3) {
    if (Math.abs(VALUE[move.captured] - VALUE[move.piece]) <= 0) faults.push('trade-behind');
  }
  return faults;
}

const PROMOTED = 8;

/** Points a line costs the player, and what that is in pieces. */
function cost(start: string, line: Move[], me: Color) {
  const { net, promoted } = lossOn(start, line, me);
  const points = worth(net) + (promoted.theirs ? PROMOTED : 0) - (promoted.mine ? PROMOTED : 0);
  return { net, promoted, points };
}

/** The idea, unless it is a capture of something other than what the line really wins. */
function relevant(motif: Motif | undefined, net: Count, won: boolean): Motif | undefined {
  if (motif?.kind !== 'capture') return motif;
  return (won ? -net[motif.target.type] : net[motif.target.type]) > 0 ? motif : undefined;
}

export function factsOf(analysis: GameAnalysis): Facts[] {
  const history = analysis.moves.map((m) => m.move as Move);
  return analysis.moves.map((analyzed, i) => {
    const move = history[i];
    const me = move.color;
    const { before, after, centipawnLoss: loss } = analyzed;
    const phase = phaseOf(move.before, i + 1);

    const toMate = mateIn(before);
    const mated = mateIn(after);
    const bestAll = playLine(move.before, analyzed.bestLine, toMate ? 60 : undefined);
    const repliesAll = playLine(move.after, analyzed.replyLine, mated ? 60 : undefined);
    const best = bestAll[0] ?? playLine(move.before, analyzed.bestMove ? [analyzed.bestMove] : [])[0];
    const isBest = best ? best.san === move.san : loss === 0;
    const bestLine = settle(bestAll);
    const replies = settle(repliesAll);

    let harm: Harm | undefined;
    let missed: Missed | undefined;
    let damageAt = replies.length;

    if (mated !== null && mated < 0 && !(toMate !== null && toMate < 0)) {
      const whole = repliesAll.at(-1)?.san.includes('#') ? motifOf(repliesAll) : undefined;
      harm = { kind: 'mate', moves: -mated, motif: whole };
    }
    if (toMate !== null && toMate > 0 && !(mated !== null && mated >= 0) && !move.san.includes('#')) {
      missed = { kind: 'mate', moves: toMate, motif: bestAll.at(-1)?.san.includes('#') ? motifOf(bestAll) : undefined };
    }

    const previous = history[i - 1];
    const retake = !!previous?.captured && best?.captured !== undefined && best.to === previous.to;
    const instead = cost(move.before, bestLine, me);
    const gain = (): Missed | undefined => {
      if (instead.promoted.mine) return { kind: 'promotion' };
      if (instead.points > -1 || worth(instead.net) > -1) return undefined;
      const motif = relevant(motifOf(bestLine), instead.net, true);
      return { kind: 'material', what: describe(instead.net, true), points: -worth(instead.net), motif, retake };
    };

    if (loss >= NOTICEABLE_CP && analyzed.replyLine.length > 0) {
      const lost = cost(move.before, replies, me);
      const worse = lost.points - instead.points >= 1;
      if (!harm && worse && lost.promoted.theirs && !instead.promoted.theirs) harm = { kind: 'promotion' };
      if (!harm && worse && worth(lost.net) >= 1) {
        const what = describe(lost.net);
        const seen = replies.findIndex((_, n) => describe(lossOn(move.before, replies.slice(0, n + 1), me).net) === what);
        damageAt = seen + 1;
        const motif = relevant(motifOf(replies), lost.net, false);
        const cause = motif?.kind === 'capture' ? causeOf(move, replies[0]) : undefined;
        // Name the capture of the biggest piece lost, if the first answer doesn't explain it.
        const biggest = (['q', 'r', 'b', 'n', 'p'] as const).find((p) => lost.net[p] > 0);
        const falls = motif ? undefined : replies.slice(1, damageAt).find((m) => m.color !== me && m.captured === biggest);
        harm = { kind: 'material', what, points: worth(lost.net), motif, cause, falls };
      }
      if (!missed && worse) missed = gain();
    }
    const mates = isBest && toMate !== null && toMate > 0;
    const won = isBest && !mates && bestLine.length > 0 ? gain() : undefined;
    const found: Missed | undefined = mates
      ? { kind: 'mate', moves: toMate, motif: bestAll.at(-1)?.san.includes('#') ? motifOf(bestAll) : undefined }
      : won && (won.kind !== 'material' || (won.points >= 2 && won.motif && !won.retake))
        ? won
        : undefined;

    return {
      ply: i + 1,
      move,
      analyzed,
      phase,
      best,
      isBest,
      bestLine: missed?.kind === 'mate' ? bestAll : bestLine,
      playedLine: [move, ...(harm?.kind === 'mate' ? repliesAll : replies)],
      damageAt: harm?.kind === 'mate' ? repliesAll.length + 1 : damageAt + 1,
      harm,
      missed,
      found,
      faults: loss >= NOTICEABLE_CP ? faultsOf(move, phase, history.slice(0, i)) : [],
      merits: aimsOf(move, phase, history[i - 1]),
      answer: replies[0] ? aimsOf(replies[0], phase, move) : [],
      costs: analyzed.replyLine.length > 0 ? cost(move.before, replies, me).points : undefined,
      safe: instead.points <= 0 && !(toMate !== null && toMate < 0),
      aims: best && !isBest ? aimsOf(best, phase, history[i - 1]) : [],
    };
  });
}
