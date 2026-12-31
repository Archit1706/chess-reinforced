/** What a slip was about: a habit to build, and where on the site to practice it. */
import type { Facts, Motif } from './facts';

export type Theme =
  | 'hanging' | 'guard' | 'fork' | 'pin' | 'skewer' | 'discovered' | 'mate' | 'back-rank' | 'smothered' | 'tactic' | 'combination' | 'retake'
  | 'early-queen' | 'same-piece' | 'castling' | 'king-pawns' | 'rim-knight' | 'trading' | 'promotion' | 'opening' | 'plan' | 'endgame';

interface ThemeInfo {
  /** "3 times: pieces left where they could be taken". */
  label: string;
  /** For newer players, and for experienced ones. */
  tip: string;
  deeper: string;
  links: { label: string; href: string }[];
}

const lesson = (label: string, path: string) => ({ label: `Lesson: ${label}`, href: `/lessons/${path}` });
const puzzles = (label: string, slug: string) => ({ label: `Puzzles: ${label}`, href: `/puzzles/${slug}` });

export const THEMES: Record<Theme, ThemeInfo> = {
  hanging: {
    label: 'pieces left where they could be taken',
    tip: 'Before you let go of a piece, look at every enemy piece and ask: can it take something of mine now?',
    deeper: 'Check the captures available to your opponent after each candidate move, not only on the square you are looking at.',
    links: [lesson('piece values and trading', 'strategic-thinking/piece-values-and-trading')],
  },
  guard: {
    label: 'moving a piece that was guarding something',
    tip: 'Before you move a piece, ask what it is protecting right now.',
    deeper: 'Keep track of which pieces are tied to a defensive job. They are not free to move.',
    links: [lesson('removing the defender', 'basic-tactics/removing-the-defender')],
  },
  fork: {
    label: 'forks',
    tip: 'Look for one enemy move that attacks two of your pieces. Knights are the usual culprits.',
    deeper: 'Loose pieces and an exposed king are what make forks work. Scan for squares that hit two of them.',
    links: [lesson('forks', 'basic-tactics/forks'), puzzles('forks', 'fork')],
  },
  pin: {
    label: 'pins',
    tip: 'Watch for your king or queen standing in line behind another of your pieces.',
    deeper: 'Clear the line early, or make sure the pinned piece is guarded more times than it can be attacked.',
    links: [lesson('pins', 'basic-tactics/pins'), puzzles('pins', 'pin')],
  },
  skewer: {
    label: 'skewers',
    tip: 'When two of your pieces stand on one line, a bishop, rook or queen can hit both.',
    deeper: 'Avoid lining up king and queen, or queen and rook, on an open line.',
    links: [lesson('skewers', 'basic-tactics/skewers'), puzzles('skewers', 'skewer')],
  },
  discovered: {
    label: 'discovered attacks',
    tip: 'When a piece moves away, look at what the piece behind it can now see.',
    deeper: 'Treat a masked line at your king or queen as if it were already open.',
    links: [lesson('discovered attacks', 'basic-tactics/discovered-attacks'), puzzles('discovered attacks', 'discovered-attack')],
  },
  mate: {
    label: 'checkmates',
    tip: 'Every move, look at all the checks first, for both sides.',
    deeper: 'Calculate every forcing check to the end before you look at quieter moves.',
    links: [puzzles('mate in 1', 'mate-in-1'), puzzles('mate in 2', 'mate-in-2')],
  },
  'back-rank': {
    label: 'back-rank checkmates',
    tip: 'Give your castled king an escape square by moving a pawn in front of it, once the rooks have open lines.',
    deeper: 'Count the guards of the back rank before you let a rook or queen leave it.',
    links: [lesson('back-rank mate', 'checkmate-patterns/back-rank-mate'), puzzles('back-rank mates', 'back-rank-mate')],
  },
  smothered: {
    label: 'smothered checkmates',
    tip: 'A king surrounded by its own pieces can be mated by a single knight.',
    deeper: 'Watch knight checks whenever the king has no free square beside it.',
    links: [lesson('smothered mate', 'checkmate-patterns/smothered-mate')],
  },
  tactic: {
    label: 'chances to win something that slipped by',
    tip: 'On every turn, look at checks, captures and attacks first. Most free pieces are found that way.',
    deeper: 'When your opponent leaves something loose, stop and look for the forcing move.',
    links: [puzzles('forks', 'fork'), lesson('double attack', 'basic-tactics/double-attack')],
  },
  combination: {
    label: 'short combinations you walked into',
    tip: 'Once you have chosen a move, look at the checks, captures and attacks it allows before you play it.',
    deeper: 'Follow every forcing reply until the position is quiet. The damage often comes on the second or third move.',
    links: [puzzles('mate in 2', 'mate-in-2'), puzzles('deflection', 'deflection'), puzzles('sacrifices', 'sacrifice')],
  },
  retake: {
    label: 'pieces not taken back',
    tip: 'When a piece of yours is taken, first check whether you can take back.',
    deeper: 'Not recapturing at once is only right when the move in between is more forcing.',
    links: [lesson('piece values and trading', 'strategic-thinking/piece-values-and-trading')],
  },
  'early-queen': {
    label: 'bringing the queen out early',
    tip: 'Bring out knights and bishops first. An early queen gets chased around.',
    deeper: 'Each time the queen is hit, your opponent develops for free.',
    links: [lesson('the queen too early', 'opening-principles/queen-too-early')],
  },
  'same-piece': {
    label: 'moving the same piece twice in the opening',
    tip: 'In the opening, try to move each piece once until they are all out.',
    deeper: 'A second move with the same piece needs a concrete reason, such as winning something.',
    links: [lesson('develop your pieces', 'opening-principles/develop-pieces')],
  },
  castling: {
    label: 'losing the right to castle',
    tip: 'Moving the king means you can never castle. Castle early instead.',
    deeper: 'Keep the king still until you know which side is safe.',
    links: [lesson('king safety', 'opening-principles/king-safety')],
  },
  'king-pawns': {
    label: 'moving the pawns in front of the king',
    tip: 'The pawns in front of your castled king are its wall. Leave them alone without a good reason.',
    deeper: 'Every pawn move there leaves squares behind that can never be guarded by a pawn again.',
    links: [lesson('king safety', 'opening-principles/king-safety')],
  },
  'rim-knight': {
    label: 'knights on the edge of the board',
    tip: 'A knight on the edge reaches half as many squares as one in the middle.',
    deeper: 'Route knights towards squares where a pawn cannot chase them.',
    links: [lesson('outposts', 'middlegame-strategy/outposts')],
  },
  trading: {
    label: 'trading pieces while behind',
    tip: 'When you have fewer pieces, avoid even trades. They bring your opponent closer to winning.',
    deeper: 'Behind in material, trade pawns and keep the pieces.',
    links: [lesson('piece values and trading', 'strategic-thinking/piece-values-and-trading')],
  },
  promotion: {
    label: 'pawns allowed to promote',
    tip: 'Count the squares: can your king or a piece catch that pawn before it reaches the end?',
    deeper: 'Block a passed pawn early, before it needs a rook to hold it.',
    links: [lesson('passed pawns', 'endgame-basics/passed-pawns')],
  },
  opening: {
    label: 'slow moves in the opening',
    tip: 'In the opening: a pawn in the centre, knights and bishops out, then castle.',
    deeper: 'Compare how many pieces each side has out. Falling behind is what costs you here.',
    links: [lesson('control the centre', 'opening-principles/center-control'), { label: 'Practice an opening', href: '/openings' }],
  },
  plan: {
    label: 'moves without a clear purpose',
    tip: 'When nothing is under attack, find your piece that does the least and give it a better square.',
    deeper: 'Ask what your opponent wants to play next, and whether your move does anything about it.',
    links: [lesson('improve your worst piece', 'strategic-thinking/improve-your-worst-piece')],
  },
  endgame: {
    label: 'endgame technique',
    tip: 'With few pieces left, bring the king to the centre and push your passed pawns.',
    deeper: 'Active king, active rook, then pawns. Passive defence usually loses.',
    links: [lesson('king and pawn endgames', 'endgame-basics/king-pawn-endgame'), lesson('rook endgames', 'endgame-basics/rook-endgames'), { label: 'Practice endgames', href: '/endgames' }],
  },
};

function fromMotif(motif: Motif | undefined): Theme | undefined {
  if (!motif || motif.kind === 'capture') return undefined;
  return motif.kind === 'mate' ? (motif.shape ?? 'mate') : motif.kind;
}

const FAULT: Record<Facts['faults'][number], Theme> = {
  'early-queen': 'early-queen',
  'same-piece': 'same-piece',
  'lost-castling': 'castling',
  'king-pawns': 'king-pawns',
  'rim-knight': 'rim-knight',
  'trade-behind': 'trading',
};

/** The one thing to learn from a slip. */
export function themeOf(f: Facts): Theme {
  if (f.harm?.kind === 'mate') return fromMotif(f.harm.motif) ?? 'mate';
  if (f.harm?.kind === 'promotion') return 'promotion';
  if (f.missed?.kind === 'mate') return fromMotif(f.missed.motif) ?? 'mate';
  const missedMore = f.missed?.kind === 'material' && f.missed.points > (f.harm?.points ?? 0);
  if (f.harm && !missedMore && !f.harm.motif) return 'combination';
  if (f.harm && !missedMore) return fromMotif(f.harm.motif) ?? (f.harm.cause === 'unguarded' ? 'guard' : 'hanging');
  if (f.missed?.kind === 'promotion') return 'promotion';
  if (f.missed) return f.missed.retake ? 'retake' : (fromMotif(f.missed.motif) ?? 'tactic');
  if (f.faults[0]) return FAULT[f.faults[0]];
  return f.phase === 'opening' ? 'opening' : f.phase === 'endgame' ? 'endgame' : 'plan';
}
