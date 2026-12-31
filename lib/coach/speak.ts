/** Puts the facts about a move into words, for the player's level and settings. Pure and tested. */
import type { Color, Move } from 'chess.js';
import { NAME } from '@/lib/material';
import { numberedFrom } from '@/lib/openings/types';
import type { Aim, Facts, Fault, Missed, Motif, PieceAt } from './facts';
import { isWorthStopping, type CoachLevel, type CoachStyle } from './settings';
import { THEMES, themeOf, type Theme } from './themes';

export interface Voice {
  level: CoachLevel;
  style: CoachStyle;
  /** The reader's colour, or null when nobody at this screen is "you". */
  you: Color | null;
}

export interface Explanation {
  tone: 'bad' | 'missed' | 'good' | 'neutral';
  title: string;
  why: string[];
  /** The better move, kept apart so it can stay hidden while the player looks for it. */
  better: string[];
  /** The moves that prove it, already numbered. */
  line?: string;
  betterLine?: string;
  tip?: string;
  /** A kind word, in the encouraging tone. */
  comfort?: string;
  theme?: Theme;
  terms: { term: string; meaning: string }[];
}

const TERMS = {
  fork: 'one piece attacking two or more things at once.',
  pin: 'a piece that cannot safely move, because something more valuable stands behind it.',
  skewer: 'like a pin the other way round: the valuable piece is in front and has to move.',
  'discovered attack': 'a piece moves away and uncovers an attack by the piece behind it.',
  'back rank': "the row closest to a player, where the king is often shut in by its own pawns.",
  'smothered mate': 'checkmate by a knight against a king boxed in by its own pieces.',
  develop: 'to bring a piece from its starting square into play.',
  'open file': 'a column with no pawns on it, which gives a rook a clear road.',
  'passed pawn': 'a pawn that no enemy pawn can block or take on its way to promotion.',
  promote: 'a pawn that reaches the far end turns into a queen, or any other piece.',
} as const;
type Term = keyof typeof TERMS;

/** How far ahead a forced mate is still worth talking about. */
const MATE_RANGE: Record<CoachLevel, number> = { beginner: 2, improving: 3, club: 5, advanced: 8 };
const LINE_PLIES: Record<CoachLevel, number> = { beginner: 4, improving: 5, club: 7, advanced: 9 };

const capital = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const list = (items: string[]) => (items.length < 2 ? items.join('') : `${items.slice(0, -1).join(', ')} and ${items.at(-1)}`);

export function sayMove(move: Move, words: boolean): string {
  if (!words) return move.san;
  const end = move.san.includes('#') ? ', checkmate' : move.san.includes('+') ? ' with check' : '';
  if (move.isKingsideCastle()) return `castling kingside${end}`;
  if (move.isQueensideCastle()) return `castling queenside${end}`;
  const promotion = move.promotion ? `, becoming a ${NAME[move.promotion]}` : '';
  const action = move.captured ? `takes the ${NAME[move.captured]} on` : 'to';
  return `${NAME[move.piece]} ${action} ${move.to}${promotion}${end}`;
}

/** Beyond this the game is decided, and calling a move good or bad says little. */
const DECIDED = 900;

/** Winning, better, level, worse, losing. */
function standing(cp: number): number {
  const size = Math.abs(cp) >= 300 ? 2 : Math.abs(cp) >= 100 ? 1 : 0;
  return cp < 0 ? -size : size;
}

export const scoreText = (cp: number) =>
  Math.abs(cp) > 20_000 ? (cp > 0 ? 'mate' : '−mate') : `${cp > 0 ? '+' : cp < 0 ? '−' : ''}${Math.abs(cp / 100).toFixed(1)}`;

/** Does the coach stop here? */
export function isMoment(f: Facts, { style, level, you }: Voice): boolean {
  if (style.sides === 'mine' && you !== null && f.move.color !== you) return false;
  if (isWorthStopping(f.analyzed.classification, style.from)) return true;
  // Missing a mate in an already won game costs no points, but it is worth seeing.
  return f.missed?.kind === 'mate' && f.missed.moves <= Math.min(3, MATE_RANGE[level]);
}

export function explain(f: Facts, voice: Voice): Explanation {
  const { style, level, you } = voice;
  const me = f.move.color;
  const words = style.moves === 'words';
  const short = style.length === 'short';
  const kind = style.tone === 'encouraging';
  const say = (m: Move) => sayMove(m, words);
  const used = new Set<Term>();
  const term = (t: Term, text: string = t) => {
    used.add(t);
    return text;
  };
  const whose = (color: Color) => (you === null ? (color === 'w' ? "White's" : "Black's") : color === you ? 'your' : "your opponent's");
  const side = (color: Color) => (you === null ? (color === 'w' ? 'White' : 'Black') : color === you ? 'you' : 'your opponent');
  const piece = (p: PieceAt) => (p.type === 'k' ? `${whose(p.color)} king` : `${whose(p.color)} ${NAME[p.type]} on ${p.square}`);
  const meaning = () => (style.terms ? [...used].map((t) => ({ term: t, meaning: TERMS[t] })) : []);
  const from0 = (m: Move) => (Number(m.before.split(' ')[5]) - 1) * 2 + (m.color === 'b' ? 1 : 0);
  const numbered = (line: Move[], max = LINE_PLIES[level]) =>
    style.lines && line.length > 1 ? numberedFrom(from0(line[0]), line.slice(0, max)) : undefined;

  const motifText = (m: Motif | undefined): string | undefined => {
    switch (m?.kind) {
      case 'mate':
        if (m.shape === 'back-rank') return `The king is shut in on its ${term('back rank')} and has nowhere to go.`;
        return m.shape === 'smothered' ? `It is a ${term('smothered mate')}: the king is boxed in by its own pieces.` : undefined;
      case 'fork':
        return `That is a ${term('fork')}: the ${NAME[m.by.type]} attacks ${list(m.targets.slice(0, 3).map(piece))} at the same time.`;
      case 'pin':
        return `That is a ${term('pin')}: ${piece(m.front)} cannot move away without giving up ${piece(m.behind)}.`;
      case 'skewer':
        return `That is a ${term('skewer')}: when ${piece(m.front)} moves, ${piece(m.behind)} falls.`;
      case 'discovered':
        return `That is a ${term('discovered attack')}: it opens the line from ${piece(m.by)} to ${piece(m.target)}.`;
      default:
        return undefined;
    }
  };

  const gainText = (m: Missed): string => {
    if (m.kind === 'mate') return m.moves <= 1 ? 'It was checkmate on the spot.' : `It forces checkmate in ${m.moves}.`;
    if (m.kind === 'promotion') return `It gets a pawn through to ${term('promote')}.`;
    if (m.retake) return 'It takes back the piece that was just captured.';
    const free = m.motif?.kind === 'capture' && m.motif.free;
    return free ? `It wins ${m.what}, and nothing can take back.` : `It wins ${m.what}.`;
  };

  // The move's own name already says that it checks, or what a suggested move takes.
  const aimsText = (aims: Aim[], named = true) => {
    const kept = aims.filter((a) => a.kind !== 'check' && !(named && words && a.kind === 'takes')).slice(0, short ? 1 : 2);
    return kept.length > 0 ? list(kept.map(aimText)) : undefined;
  };
  const aimText = (a: Aim): string => {
    switch (a.kind) {
      case 'castle':
        return 'puts the king in safety and brings a rook into play';
      case 'develop':
        return style.terms ? `${term('develop', 'develops')} a new piece` : 'develops a piece';
      case 'centre':
        return 'takes space in the centre';
      case 'retake':
        return 'takes back';
      case 'trade-ahead':
        return 'trades pieces while ahead, which makes the win simpler';
      case 'open-file':
        return `puts the rook on an ${term('open file')}`;
      case 'seventh':
        return "brings the rook to the row where the enemy pawns stand";
      case 'passed-pawn':
        return `pushes a ${term('passed pawn')}`;
      case 'promote':
        return 'gets a new queen or piece';
      case 'king-active':
        return 'brings the king towards the centre, where it belongs in an endgame';
      case 'check':
        return 'gives check';
      case 'save':
        return `takes the ${NAME[a.type]} out of danger`;
      case 'escape':
        return 'deals with the check';
      case 'guard':
        return `guards ${piece(a.piece)}`;
      case 'attack':
        return `attacks ${piece(a.piece)}`;
      case 'takes':
        return `takes ${piece(a.piece)}`;
    }
  };

  const faultText = (fault: Fault): string => {
    switch (fault) {
      case 'early-queen':
        return `The queen comes out while most of ${whose(me)} knights and bishops are still at home.`;
      case 'same-piece':
        return `This ${NAME[f.move.piece]} has moved before, while other pieces are still waiting to come out.`;
      case 'lost-castling':
        return `Moving the king means ${side(me)} can no longer castle.`;
      case 'king-pawns':
        return `It loosens the pawns in front of ${whose(me)} king.`;
      case 'rim-knight':
        return `On ${f.move.to} the knight stands at the edge and reaches few squares.`;
      case 'trade-behind':
        return `Trading pieces helps the side with more of them, and that is not ${side(me)}.`;
    }
  };

  const { before, after, classification, centipawnLoss } = f.analyzed;
  const slip = classification === 'inaccuracy' || classification === 'mistake' || classification === 'blunder';
  const range = MATE_RANGE[level];
  const allowsMate = f.harm?.kind === 'mate' && (slip || f.harm.moves <= range) ? f.harm : undefined;
  const missedMate = f.missed?.kind === 'mate' && (slip || f.missed.moves <= range) ? f.missed : undefined;

  // ---- Good moves ----
  if (!slip && !allowsMate && !missedMate) {
    const why: string[] = [];
    let title = f.isBest ? 'The best move' : 'A good move';
    let line: string | undefined;
    if (f.move.san.includes('#')) title = 'Checkmate';
    else if (f.found && (f.found.kind !== 'mate' || f.found.moves <= range)) {
      title = kind && me === you ? 'Well spotted' : 'The best move';
      why.push(gainText(f.found));
      const idea = f.found.kind === 'promotion' ? undefined : motifText(f.found.motif);
      if (idea && !short) why.push(idea);
      line = numbered(f.bestLine);
    } else {
      if (!f.isBest && Math.abs(before) >= DECIDED && Math.abs(after) >= DECIDED) title = before > 0 ? 'Still winning' : 'The game was already lost here';
      const does = aimsText(f.merits, false);
      if (does) why.push(`It ${does}.`);
    }
    return { tone: f.isBest || f.found ? 'good' : 'neutral', title, why, better: [], line, terms: meaning() };
  }

  // ---- Slips ----
  const why: string[] = [];
  const better: string[] = [];
  const reply = f.playedLine[1];
  let title: string;
  let tone: Explanation['tone'] = 'bad';

  if (allowsMate) {
    title = allowsMate.moves <= 1 ? 'This allows checkmate next move' : `This allows checkmate in ${allowsMate.moves}`;
    if (reply) why.push(allowsMate.moves <= 1 ? `The answer is ${say(reply)}.` : `It starts with ${say(reply)}.`);
    const shape = motifText(allowsMate.motif);
    if (shape) why.push(shape);
  } else if (f.harm?.kind === 'promotion') {
    title = 'This lets a pawn through';
    why.push(`${capital(whose(me === 'w' ? 'b' : 'w'))} pawn gets to the end of the board and will ${term('promote')}.`);
  } else if (f.harm?.kind === 'material') {
    title = `This loses ${f.harm.what}`;
    const { motif, cause } = f.harm;
    if (reply) {
      if (motif?.kind === 'capture') {
        const target = piece(motif.target);
        const how: Record<string, string> = {
          'moved-into': `The ${NAME[motif.target.type]} lands on a square where the ${NAME[motif.by.type]} on ${motif.by.square} can take it.`,
          ignored: `${capital(target)} could already be taken, and this move does nothing about it.`,
          unguarded: `The ${NAME[f.move.piece]} was guarding ${target}. Now it no longer does.`,
          opened: `It opens the way to ${target}.`,
        };
        if (cause) why.push(how[cause]);
        why.push(`The answer is ${say(reply)}${motif.free && cause !== 'moved-into' ? ', and nothing can take back' : ''}.`);
      } else {
        why.push(`The problem is ${say(reply)}.`);
        const idea = motifText(motif);
        if (idea) why.push(idea);
        if (f.harm.falls) why.push(`It leads to ${say(f.harm.falls)}.`);
      }
    }
  } else if (missedMate) {
    title = missedMate.moves <= 1 ? 'There was a checkmate here' : `There was a forced checkmate in ${missedMate.moves}`;
    tone = 'missed';
  } else if (f.missed) {
    title = f.missed.kind === 'material' ? (f.missed.retake ? `${capital(side(me))} could have taken back` : `A chance to win ${f.missed.what}`) : 'A pawn could have promoted';
    tone = 'missed';
  } else {
    title = classification === 'inaccuracy' ? 'There was a better move' : 'This makes the position harder';
    why.push(...f.faults.slice(0, short ? 1 : 2).map(faultText));
    const does = aimsText(f.answer, false);
    const calm = f.costs !== undefined && f.costs <= 0 && !f.answer.some((a) => a.kind === 'takes');
    if (f.costs !== undefined && f.costs > 0) why.push('Something was going to be lost here anyway, but this makes it worse.');
    if (reply && does && (why.length === 0 || !short)) {
      why.push(`${why.length === 0 && calm ? 'Nothing is lost straight away, but the' : 'The'} best answer is ${say(reply)}, which ${does}.`);
    }
    if (why.length === 0 && calm) why.push('Nothing is lost straight away.');
  }

  const [from, to] = [standing(before), standing(after)];
  if (!allowsMate && from !== to && Math.abs(before) < 20_000) {
    const names: Record<string, string> = { '2': 'winning', '1': 'better', '0': 'level', '-1': 'worse', '-2': 'losing' };
    const [was, now] = [names[from], names[to]];
    const verb = you === me ? 'were' : 'was';
    const subject = capital(side(me));
    if (to < from) why.push(to === 0 ? `${subject} ${verb} ${was}. Now the game is level.` : from === 0 ? `The game was level. Now ${side(me)} ${you === me ? 'are' : 'is'} ${now}.` : `${subject} ${verb} ${was} before this move, and ${you === me ? 'are' : 'is'} ${now} after it.`);
  }

  if (f.best && !f.isBest) {
    better.push(`Better was ${say(f.best)}.`);
    const gain = missedMate ?? (f.missed?.kind === 'mate' ? undefined : f.missed);
    if (gain) {
      better.push(gainText(gain));
      const idea = gain.kind === 'promotion' ? undefined : motifText(gain.motif);
      if (idea && !short) better.push(idea);
    } else {
      const does = aimsText(f.aims);
      if (does) better.push(`It ${does}.`);
      if (allowsMate && f.analyzed.before > -20_000) better.push('It stops the checkmate.');
      else if (f.harm && f.safe) better.push('Nothing is lost that way.');
      if (better.length === 1 && f.bestLine.length > 1) better.push('Play the line through to see how it goes.');
    }
  }

  const theme = themeOf(f);
  const info = THEMES[theme];
  const experienced = level === 'club' || level === 'advanced';
  const showScore = style.numbers && centipawnLoss > 0;
  if (showScore) {
    // From White's side, like every other score in the review.
    const sign = me === 'w' ? 1 : -1;
    why.push(`Score: ${scoreText(before * sign)} before, ${scoreText(after * sign)} after.`);
  }
  const comfort = ['Everyone does this now and then.', 'This one is easy to miss.', 'It gets easier with practice.'];
  const tip = short ? undefined : experienced ? info.deeper : info.tip;
  // A mate, or a loss, is only proven once the line reaches it.
  const played = f.playedLine.slice(0, Math.max(f.damageAt, 2));
  return {
    tone,
    title,
    why,
    better,
    line: f.harm ? numbered(played, Math.max(LINE_PLIES[level], f.damageAt)) : undefined,
    betterLine: numbered(f.bestLine, missedMate ? 15 : undefined),
    tip,
    comfort: kind && you === me && !short ? comfort[f.ply % 3] : undefined,
    theme,
    terms: meaning(),
  };
}
