/** Who you can play against. How each one plays is in style.ts; the level is chosen separately. */
import { botName, type BanterVoice } from '@/lib/banter';

export const OPPONENT_IDS = ['classic', 'blaze', 'boulder', 'barter', 'duchess', 'gallop', 'trample'] as const;
export type OpponentId = (typeof OPPONENT_IDS)[number];

export interface Opponent {
  /** Permanent: saved games refer to it. */
  id: OpponentId;
  name: string;
  /** Its piece, drawn beside its name. */
  piece: string;
  /** How it plays, in a few words for the list. */
  style: string;
  /** What to expect and how to beat it. */
  about: string;
  beatIt: string;
  /** What playing it teaches. */
  learn: { href: string; label: string };
  voice?: BanterVoice;
}

export const OPPONENTS: Opponent[] = [
  {
    id: 'classic',
    name: 'All-rounder',
    piece: '♚',
    style: 'Plays it straight',
    about: 'Plays whatever it thinks is best, with no favorite openings and no habits to exploit.',
    beatIt: 'Play sound chess: develop, castle, and check what each move attacks.',
    learn: { href: '/guides/how-to-get-better-at-chess', label: 'How to get better at chess' },
  },
  {
    id: 'blaze',
    name: 'Blaze',
    piece: '♝',
    style: 'Attacks your king',
    about: 'Opens with gambits, points everything at your king and likes to keep the queens on.',
    beatIt: 'Castle early, leave the pawns in front of your king alone, and swap pieces to cool things down.',
    learn: { href: '/lessons/opening-principles/king-safety', label: 'Lesson: king safety' },
    voice: {
      start: ['Quiet games bore me. Shall we?', 'I hope you brought a safe king.', 'One of these kings won’t last long.'],
      winForComputer: ['Straight for the king. Works every time.', 'That was fun. Castle sooner next time!'],
      lossForComputer: ['You put the fire out. Well defended!', 'I threw everything at you, and you held. Respect.'],
      computerCheck: ['Check! It’s getting warm in there.', 'Check. Run, little king.'],
      castlePlayer: ['Castled? Good, now I know where to aim.'],
      leadPlayer: ['Pawns are fuel. I still have my attack.', 'You have the pieces. I have the ideas.'],
    },
  },
  {
    id: 'boulder',
    name: 'Boulder',
    piece: '♜',
    style: 'Solid, waits for mistakes',
    about: 'Builds a wall of pawns, castles at once and rarely takes a risk. It waits for you to overreach.',
    beatIt: 'Don’t rush. Improve your worst piece, gain space, and open a file only when your rooks are ready.',
    learn: { href: '/lessons/strategic-thinking/improve-your-worst-piece', label: 'Lesson: improve your worst piece' },
    voice: {
      start: ['No hurry. I have all day.', 'Take your time. I will.', 'Walls first. Everything else later.'],
      winForComputer: ['Patience wins. It usually does.', 'You pushed, I stood still. That was enough.'],
      lossForComputer: ['You found the crack. Very well played.', 'Hm. Nobody gets through there. You did.'],
      castleComputer: ['Door locked.', 'King’s home. Now we can talk.'],
      leadEven: ['Level. That suits me fine.', 'Nothing is happening. Lovely.'],
      computerCapture: ['You left the {piece} too far from home.'],
    },
  },
  {
    id: 'barter',
    name: 'Barter',
    piece: '♟',
    style: 'Trades down to an endgame',
    about: 'Swaps pieces whenever it can, queens first, and tries to win with a king and a few pawns.',
    beatIt: 'Trade only when it helps you, avoid weak pawns, and know your basic endgames.',
    learn: { href: '/endgames', label: 'Practice in the endgame trainer' },
    voice: {
      start: ['Shall we trade? I always want to trade.', 'Fewer pieces, clearer minds.', 'I’ll swap you anything on this board.'],
      winForComputer: ['Fewer pieces, fewer problems. For me.', 'The endgame is where I live. Come and practice.'],
      lossForComputer: ['You beat me in my own shop. Well done!', 'A bad deal for me. Good game!'],
      computerCapture: ['Your {piece} for mine. Fair is fair.', 'That {piece} looked like a good price.'],
      playerCapture: ['My {piece}! Fine, I’ll take something back.'],
      leadEven: ['Level, and emptier by the minute. Perfect.'],
    },
  },
  {
    id: 'duchess',
    name: 'Duchess',
    piece: '♛',
    style: 'Brings the queen out early',
    about: 'Sends the queen out in the first few moves and hopes you miss the threat. Yes, Scholar’s Mate too.',
    beatIt: 'Look at what the queen attacks, then develop pieces with a threat to her. She loses time with every step.',
    learn: { href: '/lessons/opening-principles/queen-too-early', label: 'Lesson: when the queen comes out too early' },
    voice: {
      start: ['The queen does not wait for the others.', 'Why start with pawns when one has a queen?', 'Do keep an eye on f7, dear.'],
      winForComputer: ['One piece was enough. How elegant.', 'She came, she saw. You know the rest.'],
      lossForComputer: ['You chased her all over the board. Bravo!', 'Perhaps she should have waited. Well played.'],
      playerCapture: ['My {piece}? How very rude.'],
      computerCheck: ['Check. A curtsy would do.', 'Check, darling.'],
      undo: ['A second try? How gracious of me.'],
    },
  },
  {
    id: 'gallop',
    name: 'Gallop',
    piece: '♞',
    style: 'Loves knights and forks',
    about: 'Gets both knights out first, keeps them on the board, and jumps wherever they can hit two things.',
    beatIt: 'Before each move, look where its knights can land. Take away good squares with your pawns.',
    learn: { href: '/lessons/basic-tactics/forks', label: 'Lesson: forks' },
    voice: {
      start: ['Two steps, then sideways. Try to keep up!', 'My horses are ready. Are yours?', 'Watch the L-shapes.'],
      winForComputer: ['Hoofprints all over your position!', 'You never see the knight coming. Rematch?'],
      lossForComputer: ['You had me fenced in. Good game!', 'My horses need a rest. Well played!'],
      blunder: ['Fork and grab: thanks for the {piece}! Check every knight jump.', 'Free {piece}! Ask where my knights can go next.'],
      computerCheck: ['Check! Giddy up.'],
      leadPlayer: ['You’re ahead, but can you count knight moves?'],
    },
  },
  {
    id: 'trample',
    name: 'Trample',
    piece: '♙',
    style: 'Pushes pawns, takes space',
    about: 'Marches its pawns up the board to squeeze you, and doesn’t mind what they leave behind.',
    beatIt: 'Every pawn move leaves a hole. Hit the front of the chain with your own pawns, then use the squares behind it.',
    learn: { href: '/lessons/attacking-play/pawn-storms', label: 'Lesson: pawn storms' },
    voice: {
      start: ['Eight little feet, all going forward.', 'I’ll be needing that half of the board too.', 'Left, right, left, right.'],
      winForComputer: ['Slow and steady. And over you.', 'No room to breathe? Break the chain next time.'],
      lossForComputer: ['You walked right through the holes. Good eye!', 'Too far, too fast. Well played!'],
      promotionComputer: ['And that is why we march. A queen!'],
      leadEven: ['Getting crowded over there?', 'I still have pawns to push.'],
    },
  },
];

export const isOpponentId = (id: unknown): id is OpponentId => OPPONENT_IDS.includes(id as OpponentId);

export const findOpponent = (id: OpponentId): Opponent => OPPONENTS.find((o) => o.id === id) ?? OPPONENTS[0];

/** The all-rounder goes by its level, as it always has. */
export const opponentName = (id: OpponentId, elo: number): string =>
  id === 'classic' ? botName(elo) : findOpponent(id).name;

const PREFIX = 'computer:';

/** What a saved game stores in `opponentType`. Plain "computer" is the all-rounder. */
export const opponentType = (id: OpponentId): string => (id === 'classic' ? 'computer' : PREFIX + id);

export function opponentFromType(type: string): OpponentId {
  const id = type.startsWith(PREFIX) ? type.slice(PREFIX.length) : 'classic';
  return isOpponentId(id) ? id : 'classic';
}

/** "Blaze" or "Computer", for the list of saved games. */
export const savedOpponentName = (type: string): string => {
  const id = opponentFromType(type);
  return id === 'classic' ? 'Computer' : findOpponent(id).name;
};

/** The highest level each opponent was beaten at. */
export function bestWins(
  games: { opponentType: string; opponentElo: number | null; outcome: string }[]
): Partial<Record<OpponentId, number>> {
  const best: Partial<Record<OpponentId, number>> = {};
  for (const g of games) {
    if (g.outcome !== 'win' || g.opponentElo === null) continue;
    const id = opponentFromType(g.opponentType);
    best[id] = Math.max(best[id] ?? 0, g.opponentElo);
  }
  return best;
}
