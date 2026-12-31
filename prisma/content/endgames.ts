/**
 * Endgames to practice at /endgames/<slug>. The reader plays the side to move, against the engine.
 *
 * Every position was looked up in an endgame tablebase, except the breakthrough, which has too many
 * pieces for one: check a new one at https://tablebase.lichess.ovh/standard?fen=<fen> before adding it.
 * A position that is "nearly" won teaches the wrong thing. Ids are permanent: progress is stored under them.
 */
export type EndgameGroup = 'mates' | 'pawns' | 'rooks' | 'pieces';

export interface EndgamePosition {
  id: string;
  name: string;
  fen: string;
  /** As in lesson boards: mate | promote | clear | hold N. All but `hold` are wins. */
  target: string;
  /** The plan in a sentence or two, shown as the first hint and in the list. */
  idea: string;
  /** Moves the tablebase needs, for checkmates. */
  best?: number;
  /** A winning first move (SAN) for the hint, where a short engine search may miss it. */
  first?: string;
}

export interface Endgame {
  slug: string;
  name: string;
  group: EndgameGroup;
  title: string;
  description: string;
  intro: string;
  /** How it is done, in order. */
  steps: string[];
  learn: { href: string; label: string };
  positions: EndgamePosition[];
}

export const endgames: Endgame[] = [
  {
    slug: 'queen-checkmate',
    name: 'King and queen checkmate',
    group: 'mates',
    title: 'King and Queen Checkmate: Practice Board',
    description: 'Practice checkmate with a king and queen against a lone king. The trainer warns you the moment a move gives away the win, stalemate included.',
    intro: 'The checkmate you will need most often. The queen drives the king to the edge, your own king comes to help, and the only danger is stalemate.',
    steps: [
      'Use the queen to shut the king in, a little tighter with every move.',
      'When the king is stuck on the edge, stop moving the queen and bring your own king.',
      'Before each move, check that the enemy king still has a square to go to, unless it is checkmate.',
    ],
    learn: { href: '/lessons/checkmate-patterns/queen-king-mate', label: 'Read the queen and king checkmate lesson' },
    positions: [
      { id: 'stalemate-trap', name: 'Mind the stalemate', fen: '7k/5Q2/8/8/8/3K4/8/8 w - - 0 1', target: 'mate', best: 5, idea: 'The black king has no legal move right now. Move your queen so that it does, then bring your king.' },
      { id: 'centre', name: 'From the centre', fen: '8/8/8/4k3/8/8/8/3QK3 w - - 0 1', target: 'mate', best: 7, idea: 'Shut the king in with the queen first. Your king walks up while the enemy king has less and less room.' },
      { id: 'far-king', name: 'Your king is far away', fen: '8/8/8/8/3k4/8/1K6/7Q w - - 0 1', target: 'mate', best: 7, idea: 'The queen can hold the king in a box by herself. Use the time to bring your king.' },
    ],
  },
  {
    slug: 'two-rook-checkmate',
    name: 'Two-rook checkmate',
    group: 'mates',
    title: 'Two-Rook Checkmate: Practice the Ladder',
    description: 'Practice the ladder checkmate with two rooks against a king that fights back. Play it out on the board and find out how few moves you need.',
    intro: 'Two rooks don’t need their king. They take turns: one holds a rank, the other gives check on the next one, and the king runs out of board.',
    steps: [
      'Put one rook on the rank in front of the king, so it can’t come back.',
      'Give check with the other rook. The king has to go one rank further.',
      'If the king comes close to a rook, move that rook to the far side of the board first.',
    ],
    learn: { href: '/lessons/checkmate-patterns/two-rook-mate', label: 'Read the two-rook checkmate lesson' },
    positions: [
      { id: 'ladder', name: 'Climb the ladder', fen: '8/8/8/4k3/8/8/8/RR2K3 w - - 0 1', target: 'mate', best: 6, idea: 'One rook holds a rank while the other gives check on the next. Keep both away from the king.' },
      { id: 'king-attacks', name: 'The king fights back', fen: '8/8/8/8/2k5/R7/1R6/7K w - - 0 1', target: 'mate', best: 7, idea: 'The king stands close to your rooks. When it attacks one, slide that rook along its rank to the other side.' },
    ],
  },
  {
    slug: 'rook-checkmate',
    name: 'King and rook checkmate',
    group: 'mates',
    title: 'King and Rook Checkmate: Practice Board',
    description: 'Practice checkmate with a king and one rook, from the final waiting move to a king in the middle of the board. Hints when you get stuck.',
    intro: 'One rook can’t do it alone. The rook makes a wall, the king pushes, and a quiet waiting move often does more than a check.',
    steps: [
      'Use the rook as a wall that the enemy king can’t cross.',
      'Walk your king up until it faces the enemy king, with one square between them.',
      'Then check from the side. The king has to go back one rank.',
      'If it is the wrong player’s turn, wait with the rook: move it along its wall.',
    ],
    learn: { href: '/lessons/piece-movement/rook-movement', label: 'How the rook moves' },
    positions: [
      { id: 'waiting-move', name: 'The waiting move', fen: '4k3/8/3K4/8/8/8/8/7R w - - 0 1', target: 'mate', best: 2, idea: 'You would like Black to have to move. Which rook move changes nothing else?' },
      { id: 'edge', name: 'King on the edge', fen: '3k4/8/2K5/7R/8/8/8/8 w - - 0 1', target: 'mate', best: 2, idea: 'The kings have to face each other when the rook gives check on the last rank.' },
      { id: 'facing', name: 'Drive it back', fen: '8/8/3k4/8/3K4/8/8/7R w - - 0 1', target: 'mate', best: 10, idea: 'The kings already face each other, so a check from the side drives Black back at once. Then do it again.' },
      { id: 'centre', name: 'From the centre', fen: '8/8/8/4k3/8/8/8/R3K3 w - - 0 1', target: 'mate', best: 14, idea: 'Build the wall, bring your king, then push rank by rank. Fifty moves is plenty.' },
    ],
  },
  {
    slug: 'two-bishop-checkmate',
    name: 'Two-bishop checkmate',
    group: 'mates',
    title: 'Two-Bishop Checkmate: Practice Board',
    description: 'Practice checkmate with two bishops and a king. Trap the king in a corner, avoid stalemate, and get a warning as soon as a win slips away.',
    intro: 'Side by side, two bishops make a double wall that a king can’t cross. The checkmate itself happens in a corner, and any corner will do.',
    steps: [
      'Put the bishops next to each other, so they guard two neighbouring diagonals.',
      'Bring your king close. Without it the enemy king never reaches the corner.',
      'Close the net step by step, and always leave the king one square until you can give checkmate.',
    ],
    learn: { href: '/lessons/endgame-basics/two-bishop-mate', label: 'Read the two-bishop checkmate lesson' },
    positions: [
      { id: 'corner', name: 'Into the corner', fen: '5k2/8/5K2/8/3BB3/8/8/8 w - - 0 1', target: 'mate', best: 5, idea: 'The king is on the edge. Take away its way back to the middle, then push it into a corner.' },
      { id: 'centre', name: 'From the centre', fen: '8/8/8/4k3/8/8/8/2B1KB2 w - - 0 1', target: 'mate', best: 17, idea: 'Bishops side by side, king in front of them. Shrink the king’s space with every move.' },
    ],
  },
  {
    slug: 'bishop-and-knight-checkmate',
    name: 'Bishop and knight checkmate',
    group: 'mates',
    title: 'Bishop and Knight Checkmate: Practice',
    description: 'Practice the hardest basic checkmate in three stages: the finish, the walk from the wrong corner to the right one, and the whole thing.',
    intro: 'The hardest of the basic checkmates. It only works in a corner of your bishop’s colour, so most of the work is getting the king there.',
    steps: [
      'Drive the king to the edge. It will run to the corner your bishop can’t control.',
      'Take that corner away with the knight, then walk the king along the edge to the other one.',
      'Your king stays close the whole time and guards the squares in between.',
      'Finish with two checks in a row: one from the knight, one from the bishop, in the order that fits.',
    ],
    learn: { href: '/lessons/advanced-endgames/bishop-knight-mate', label: 'Read the bishop and knight lesson' },
    positions: [
      { id: 'finish', name: 'The finish', fen: '5k2/8/5K2/5N2/8/8/8/2B5 w - - 0 1', target: 'mate', best: 6, idea: 'Your bishop controls the dark squares, so the king must end up on h8. Close the way to the left.' },
      { id: 'wrong-corner', name: 'From the wrong corner', fen: '5k2/5N2/5K2/8/4B3/8/8/8 w - - 0 1', target: 'mate', best: 18, idea: 'Your bishop is on light squares, so h8 won’t do: the king has to go to a8. Take h7 and g8 away, then follow it along the edge.' },
      { id: 'centre', name: 'All of it', fen: '8/8/8/4k3/8/8/8/2B1K1N1 w - - 0 1', target: 'mate', best: 30, idea: 'Bring all three pieces first. You have fifty moves, and best play needs about thirty.' },
    ],
  },
  {
    slug: 'king-and-pawn',
    name: 'King and pawn: winning',
    group: 'pawns',
    title: 'King and Pawn Endgame: Practice Winning',
    description: 'Practice winning with one extra pawn. Lead with the king, take the opposition, and see at once which move turns a win into a draw.',
    intro: 'The base of every endgame. With king and pawn against a king, the king leads and the pawn follows. Get that the wrong way round and it is a draw.',
    steps: [
      'Put your king in front of the pawn, not behind it.',
      'When the kings face each other, you want the other player to have to move.',
      'If it is your move instead, a spare pawn move hands the turn over.',
      'Once your king is on the sixth rank in front of the pawn, the pawn gets through.',
    ],
    learn: { href: '/lessons/endgame-basics/king-pawn-endgame', label: 'Read the king and pawn lesson' },
    positions: [
      { id: 'sixth-rank', name: 'King on the sixth', fen: '4k3/8/4K3/4P3/8/8/8/8 w - - 0 1', target: 'promote', idea: 'Step to the side and the pawn has a clear road. Your king guards the queening square.' },
      { id: 'knight-pawn', name: 'A pawn near the edge', fen: '7k/8/5K2/6P1/8/8/8/8 w - - 0 1', target: 'promote', idea: 'Careful near the corner: some natural king moves only draw here. Which square lets your king guard the pawn’s whole path?' },
      { id: 'spare-move', name: 'A move to spare', fen: '8/3k4/8/8/3K4/8/3P4/8 w - - 0 1', target: 'promote', idea: 'Go forward with the king. If the kings face each other on your turn, the pawn on d2 still has a move to spare.' },
      { id: 'long-way', name: 'From the start', fen: '4k3/8/8/8/8/4K3/4P3/8 w - - 0 1', target: 'promote', idea: 'King first. Don’t touch the pawn until your king is well ahead of it.' },
    ],
  },
  {
    slug: 'stopping-a-pawn',
    name: 'Stopping a pawn',
    group: 'pawns',
    title: 'How to Stop a Pawn: Practice Drawing',
    description: 'Practice saving pawn endgames a pawn down: the opposition, going straight back, the square of the pawn, and the famous Réti study.',
    intro: 'A pawn down with only a king left, and still often a draw. You need to know where to stand and when to step back.',
    steps: [
      'Get in front of the pawn.',
      'When you have to step back, go straight back, so you can face the king whichever side it comes from.',
      'Against a pawn on the edge, reaching the corner is enough.',
      'To catch a running pawn, step into its square: as wide as the pawn has steps to go.',
    ],
    learn: { href: '/lessons/endgame-basics/the-opposition', label: 'Read the opposition lesson' },
    positions: [
      { id: 'step-in', name: 'Into the square', fen: '8/8/8/5k2/P7/8/8/K7 b - - 0 1', target: 'hold 10', idea: 'The pawn is four steps from queening, so its square reaches from a4 to e8. Step into it.' },
      { id: 'opposition', name: 'Face the king', fen: '8/4k3/8/3K4/3P4/8/8/8 b - - 0 1', target: 'hold 12', idea: 'Only one move draws: stand so that the kings face each other and White has to move.' },
      { id: 'straight-back', name: 'Straight back', fen: '8/8/8/3k4/3P4/3K4/8/8 b - - 0 1', target: 'hold 12', idea: 'Stay in front of the pawn. When you have to give way, go straight back along its file.' },
      { id: 'edge-pawn', name: 'A pawn on the edge', fen: '8/8/8/3k4/P7/1K6/8/8 b - - 0 1', target: 'hold 12', idea: 'Run to the corner in front of the pawn. Once you are there, nobody can drive you out.' },
      { id: 'reti', name: 'Réti’s miracle', fen: '7K/8/k1P5/7p/8/8/8/8 w - - 0 1', target: 'hold 10', idea: 'You are too far from both pawns, but a diagonal step brings you closer to both at once.' },
    ],
  },
  {
    slug: 'pawn-breakthroughs',
    name: 'Pawn races and breakthroughs',
    group: 'pawns',
    title: 'Pawn Breakthrough: Practice Pawn Endgames',
    description: 'Practice winning pawn endgames with pawns on both sides: sacrifice to break through, use a far pawn as a decoy, and lose a move on purpose.',
    intro: 'With pawns on both sides, it is about making a passed pawn, and about pulling the enemy king to the wrong part of the board.',
    steps: [
      'Look for a pawn sacrifice that clears a road before you move the king.',
      'A passed pawn far from the other pawns is a decoy: while the king chases it, yours eats the rest.',
      'If you would win with the other player to move, look for a way to lose a move with your king.',
    ],
    learn: { href: '/lessons/endgame-basics/passed-pawns', label: 'Read the passed pawns lesson' },
    positions: [
      { id: 'three-on-three', name: 'Three against three', fen: '6k1/ppp5/8/PPP5/8/8/8/6K1 w - - 0 1', target: 'promote', first: 'b6', idea: 'No pawn is passed yet. Start with the one in the middle, and be ready to give up two.' },
      { id: 'decoy', name: 'The decoy', fen: '8/5kp1/6p1/8/P5P1/6K1/8/8 w - - 0 1', target: 'promote', idea: 'Black’s king has to go and stop the a-pawn. That leaves yours alone with the other pawns.' },
      { id: 'lose-a-move', name: 'Lose a move', fen: '2k5/8/p1P5/P2K4/8/8/8/8 w - - 0 1', target: 'promote', idea: 'If you could reach this position with Black to move, you would win. Your king can walk in a triangle. Black’s can’t.' },
    ],
  },
  {
    slug: 'lucena-position',
    name: 'Lucena: winning with a rook',
    group: 'rooks',
    title: 'Lucena Position: Practice Building a Bridge',
    description: 'Practice the most important win in rook endgames. Build the bridge against a rook that keeps checking, with the pawn on different files.',
    intro: 'Rook and pawn against rook, with your king in front of its own pawn. It is a win, and the way to do it is called building a bridge.',
    steps: [
      'Give a check to push the enemy king one more file away.',
      'Put your rook on the fourth rank.',
      'Bring your king out, and walk it towards your rook while Black gives checks.',
      'Block the last check with the rook. The pawn queens.',
    ],
    learn: { href: '/lessons/advanced-endgames/lucena-position', label: 'Read the Lucena lesson' },
    positions: [
      { id: 'bridge', name: 'Build the bridge', fen: '1K1k4/1P6/8/8/8/8/r7/2R5 w - - 0 1', target: 'promote', idea: 'Check on the d-file, then bring the rook to the fourth rank. It will block the last check.' },
      { id: 'other-side', name: 'On the other side', fen: '6K1/4k1P1/8/8/8/8/7r/5R2 w - - 0 1', target: 'promote', idea: 'The same plan in the mirror: check, fourth rank, king out.' },
      { id: 'centre-pawn', name: 'A centre pawn', fen: '3K4/3P1k2/8/8/8/8/2r5/4R3 w - - 0 1', target: 'promote', idea: 'Black’s king is close. Drive it a file further away before anything else.' },
      { id: 'cut-off', name: 'Before the bridge', fen: '3r4/8/5k2/8/2KP4/8/4R3/8 w - - 0 1', target: 'promote', idea: 'Your rook on the e-file keeps the black king away from the pawn. Use that right now, before Black gets a check in.' },
    ],
  },
  {
    slug: 'philidor-position',
    name: 'Philidor: drawing with a rook',
    group: 'rooks',
    title: 'Philidor Position: Practice the Rook Draw',
    description: 'Practice drawing rook against rook and pawn: Philidor’s wall, checks from behind, the back rank, and the Vancura defence, move by move.',
    intro: 'You have a rook, they have a rook and a pawn. If you know where your rook belongs, you draw. This saves more games than any other endgame.',
    steps: [
      'Keep your king in front of the pawn.',
      'Put your rook on the rank in front of the pawn, so their king can’t come forward.',
      'When the pawn steps onto that rank, go to the far end of the board and give checks from behind.',
      'Against a pawn on the a- or h-file, attack it from the side instead.',
    ],
    learn: { href: '/lessons/advanced-endgames/philidor-position', label: 'Read the Philidor lesson' },
    positions: [
      { id: 'build-the-wall', name: 'Build the wall', fen: '4k3/7R/8/3KP3/8/8/8/r7 b - - 0 1', target: 'hold 12', idea: 'White’s king wants to reach the sixth rank. Put your rook there first.' },
      { id: 'keep-the-wall', name: 'Keep the wall', fen: '4k3/7R/r7/3KP3/8/8/8/8 b - - 0 1', target: 'hold 12', idea: 'Wait with the rook along the sixth rank. Only when the pawn comes to e6 does the rook go down the board.' },
      { id: 'from-behind', name: 'Checks from behind', fen: '4k3/7R/r3P3/3K4/8/8/8/8 b - - 0 1', target: 'hold 12', idea: 'The pawn has moved up, so the king has lost its hiding place. Give checks from as far away as you can.' },
      { id: 'back-rank', name: 'Hold the back rank', fen: 'r5k1/1R6/6PK/8/8/8/8/8 b - - 0 1', target: 'hold 12', idea: 'Against a pawn on the b- or g-file you can simply sit tight: rook on the last rank, king in front of the pawn.' },
      { id: 'vancura', name: 'The Vancura defence', fen: 'R7/6k1/P4r2/1K6/8/8/8/8 b - - 0 1', target: 'hold 12', idea: 'White’s king has just protected the pawn, so check it from the side. When it moves away from the pawn, attack the pawn again. Your king stays on g7 or h7.' },
    ],
  },
  {
    slug: 'rook-vs-pawn',
    name: 'Rook against pawn',
    group: 'rooks',
    title: 'Rook vs Pawn Endgame: Practice Both Sides',
    description: 'Practice rook against a passed pawn from both sides: cut the king off, bring your own king back in time, or save the game with the pawn.',
    intro: 'A rook against one far-advanced pawn. Everything depends on the kings: who gets there first, and who is kept away.',
    steps: [
      'With the rook: cut the enemy king off from its pawn if you can.',
      'If you can’t, bring your own king as fast as possible. The rook has time, the king doesn’t.',
      'With the pawn: keep your king beside it and use your body to keep the other king out.',
    ],
    learn: { href: '/lessons/endgame-basics/rook-endgames', label: 'Read the rook endgames lesson' },
    positions: [
      { id: 'king-is-near', name: 'Your king is near', fen: '8/8/8/1pk5/8/8/8/R3K3 w - - 0 1', target: 'clear', idea: 'Bring your king in front of the pawn. The rook can attack it from anywhere later.' },
      { id: 'cut-off', name: 'Cut off the king', fen: '6K1/8/2k5/1p6/8/8/8/7R w - - 0 1', target: 'clear', idea: 'Your king is far away. Which rank must the black king not get across?' },
      { id: 'one-route', name: 'Run home', fen: '8/8/8/8/1pk5/8/8/R5K1 w - - 0 1', target: 'clear', idea: 'No time for rook moves. The king has to run, and only two squares are fast enough.' },
      { id: 'hold-with-pawn', name: 'You have the pawn', fen: '8/8/8/3K4/8/2kp4/8/7R b - - 0 1', target: 'hold 10', idea: 'You are the one with the pawn. Push, and keep your king beside it so it is always protected.' },
      { id: 'corner-trick', name: 'Saved by the corner', fen: '8/8/8/2K5/7R/kp6/8/8 b - - 0 1', target: 'hold 8', idea: 'Push now, or the white king arrives. Later, remember that a king in the corner without moves is stalemate.' },
    ],
  },
  {
    slug: 'queen-vs-pawn',
    name: 'Queen against pawn',
    group: 'pieces',
    title: 'Queen vs Pawn on the 7th: Practice Board',
    description: 'Practice queen against a pawn one step from queening. Win with the staircase, and learn why a- and c-pawns can save the game.',
    intro: 'One side has queened, the other is a step away. Against a centre pawn the queen wins with a simple staircase. Against an a-, c-, f- or h-pawn there is a way out.',
    steps: [
      'Give checks and come closer each time, like walking down a staircase.',
      'When the king has to step in front of its own pawn, you have a free move. Bring your king one step closer.',
      'Repeat until your king arrives.',
      'Against pawns on the a-, c-, f- and h-files, the corner offers stalemate, so you only win if your king is already close.',
    ],
    learn: { href: '/lessons/checkmate-patterns/queen-king-mate', label: 'Read the queen and king checkmate lesson' },
    positions: [
      { id: 'staircase', name: 'The staircase', fen: '1K6/8/8/8/8/8/3pk3/7Q w - - 0 1', target: 'clear', idea: 'Check, come closer, check again. When the king stands on d1, in front of the pawn, move your own king.' },
      { id: 'edge-pawn', name: 'King close enough', fen: '8/8/8/8/3K4/8/pk6/7Q w - - 0 1', target: 'clear', idea: 'An a-pawn usually draws, but your king is near. Don’t let the pawn queen, and bring the king right up.' },
      { id: 'c-pawn-win', name: 'Win against a c-pawn', fen: '8/8/8/8/4K3/8/2pk4/Q7 w - - 0 1', target: 'clear', idea: 'The queen has to stop the pawn now. Keep the king out of the corner on a1.' },
      { id: 'c-pawn-draw', name: 'Hold with the c-pawn', fen: '6K1/8/8/8/8/1Q6/2p5/1k6 b - - 0 1', target: 'hold 10', idea: 'You are in check. In the corner, taking your pawn would be stalemate.' },
      { id: 'a-pawn-draw', name: 'Hold with the a-pawn', fen: '6K1/8/8/8/8/1Q6/p7/1k6 b - - 0 1', target: 'hold 10', idea: 'Go in front of your own pawn. If White doesn’t let you out, you have no moves, and that is stalemate.' },
    ],
  },
  {
    slug: 'wrong-bishop',
    name: 'Right and wrong bishop',
    group: 'pieces',
    title: 'Wrong Bishop Endgame: Practice Win or Draw',
    description: 'Practice bishop and edge pawn against a king. Learn which bishop wins, which one only draws, and how to reach the corner in time.',
    intro: 'A bishop and a pawn ahead, and it can still be a draw. With a pawn on the edge, only a bishop that controls the queening corner wins.',
    steps: [
      'Look at the corner where the pawn queens. What colour is it?',
      'If the bishop controls that colour, it is a win: keep the king out of the corner, or drive it out.',
      'If not, the defender only has to reach the corner and stay there.',
    ],
    learn: { href: '/lessons/advanced-endgames/wrong-bishop', label: 'Read the wrong bishop lesson' },
    positions: [
      { id: 'reach-the-corner', name: 'Reach the corner', fen: '8/5k2/8/5K1P/8/3B4/8/8 b - - 0 1', target: 'hold 12', idea: 'White’s bishop is on light squares and h8 is dark. Get there and stay.' },
      { id: 'long-run', name: 'A longer run', fen: '8/8/3k4/8/P7/1K6/8/2B5 b - - 0 1', target: 'hold 12', idea: 'a8 is a light square and the bishop is on dark ones. Head for the corner.' },
      { id: 'right-bishop', name: 'The right bishop', fen: '8/6k1/8/5K1P/8/4B3/8/8 w - - 0 1', target: 'promote', idea: 'h8 is dark and so is your bishop. Drive the king out of the corner, but leave it a move, or it is stalemate.' },
      { id: 'right-bishop-far', name: 'Escort the pawn', fen: '8/8/3k4/8/P7/1K6/8/3B4 w - - 0 1', target: 'promote', idea: 'Your bishop controls a8, so nothing can hide there. Bring king and pawn forward together.' },
    ],
  },
  {
    slug: 'opposite-coloured-bishops',
    name: 'Opposite-coloured bishops',
    group: 'pieces',
    title: 'Opposite-Coloured Bishops: Practice the Draw',
    description: 'Practice holding a draw two pawns down with opposite-coloured bishops. Set up the blockade, then prove that White can’t break it.',
    intro: 'Your bishop and theirs never meet, so what you block stays blocked. That is why two extra pawns are often not enough to win.',
    steps: [
      'Stop the pawns on squares of your bishop’s colour, where their bishop can’t help.',
      'Against two pawns side by side, aim your bishop at one of them, so its neighbour can’t move up without being taken or blocked.',
      'Then wait. Move your bishop along its diagonal and change nothing.',
    ],
    learn: { href: '/lessons/advanced-endgames/wrong-bishop', label: 'Read the wrong bishop lesson' },
    positions: [
      { id: 'blockade', name: 'The blockade', fen: '8/3k4/3b4/3P4/2P1K3/5B2/8/8 b - - 0 1', target: 'hold 12', idea: 'The pawns are stopped on dark squares. Keep them there: wait with the bishop and don’t let c5 happen for free.' },
      { id: 'king-in-place', name: 'King in place', fen: '4k3/2b5/8/3PPB2/4K3/8/8/8 b - - 0 1', target: 'hold 12', idea: 'Your bishop already attacks e5. One king move completes the wall.' },
      { id: 'only-square', name: 'The only square', fen: '8/4k3/8/b2PPB2/4K3/8/8/8 b - - 0 1', target: 'hold 12', idea: 'Your king is well placed. Which diagonal does the bishop need, to tie a pawn down?' },
    ],
  },
];
