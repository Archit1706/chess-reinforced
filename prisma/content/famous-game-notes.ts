/** The story behind each study game: page text and search metadata. Not seeded. */
export interface FamousGameNotes {
  name: string;
  title: string;
  description: string;
  story: string[];
  /** What to look for while replaying, tied to a move number. */
  moments: { move: string; text: string }[];
}

export const famousGameNotes: Record<string, FamousGameNotes> = {
  'immortal-game': {
    name: 'The Immortal Game',
    title: 'The Immortal Game: Anderssen vs Kieseritzky, 1851',
    description: 'Adolf Anderssen gave up a bishop, both rooks and his queen, then mated with three minor pieces. Replay the Immortal Game move by move.',
    story: [
      'Adolf Anderssen and Lionel Kieseritzky played this casual game in London in 1851, during the first international chess tournament. It opens with the King’s Gambit, an opening that offers a pawn on move two to open lines against the king.',
      'Black’s queen goes hunting and collects material: a bishop, then both rooks. While she is busy in the corner, White’s remaining pieces surround the king. Anderssen even gives up his own queen before the end. The final position has White down enormous material and Black checkmated.',
    ],
    moments: [
      { move: '11.Rg1', text: 'White lets the bishop on b5 go. Time matters more than material here: every black queen move lets another white piece join in.' },
      { move: '18.Bd6', text: 'The famous offer of both rooks. Black takes, and the queen ends up on a1, as far from her king as she can be.' },
      { move: '22.Qf6+', text: 'The queen sacrifice pulls the knight off g8, away from the e7-square.' },
      { move: '23.Be7#', text: 'A bishop and two knights give mate, with nearly all of Black’s army still on the board.' },
    ],
  },
  'game-of-the-century': {
    name: 'The Game of the Century',
    title: 'Game of the Century: Byrne vs Fischer, 1956',
    description: 'Bobby Fischer was 13 when he sacrificed his queen against Donald Byrne and won. Replay the Game of the Century move by move, with key moments.',
    story: [
      'Bobby Fischer was thirteen when he played Black against Donald Byrne, one of America’s leading masters, at the Rosenwald Memorial in New York in 1956. The writer Hans Kmoch named it the Game of the Century.',
      'Byrne leaves his king in the center a little too long. Fischer opens the position, offers his queen, and gets a rook, two bishops and a pawn for her while the white king is chased back and forth by discovered checks.',
    ],
    moments: [
      { move: '11...Na4', text: 'A knight offered on the edge. Taking it lets Black win the e4-pawn and open the center against White’s uncastled king.' },
      { move: '17...Be6', text: 'The queen sacrifice. If White declines, the attack continues; if White accepts, the discovered checks begin.' },
      { move: '18...Bxc4+', text: 'Bishop and knight work a windmill: check after check, with the knight picking up a pawn on the way.' },
      { move: '41...Rc2#', text: 'Rook, bishops and knight finish the king off while White’s queen watches from the far side.' },
    ],
  },
  'opera-game': {
    name: 'The Opera Game',
    title: 'The Opera Game: Paul Morphy’s 17-Move Win, 1858',
    description: 'Paul Morphy beat two noblemen in 17 moves at the Paris Opera, 1858. Replay the best game ever for learning development, move by move.',
    story: [
      'Paul Morphy played this game in 1858 in a box at the Paris Opera, during a performance, against the Duke of Brunswick and Count Isouard, who chose their moves together.',
      'Teachers still show it first because the lesson is so clear. Morphy brings out a new piece with almost every move. His opponents move the same pieces twice and leave their king in the center. When the position opens, every white piece is already working.',
    ],
    moments: [
      { move: '4.dxe5', text: 'Black’s pinning bishop has to give itself up for the knight, or Black loses a pawn.' },
      { move: '7.Qb3', text: 'A double attack on f7 and b7. Black can’t cover both comfortably.' },
      { move: '10.Nxb5', text: 'A knight for two pawns and open lines. Black’s undeveloped pieces can’t get to the king in time.' },
      { move: '16.Qb8+', text: 'The queen sacrifice drags the knight away from d7, and 17.Rd8 is checkmate.' },
    ],
  },
  'evergreen-game': {
    name: 'The Evergreen Game',
    title: 'The Evergreen Game: Anderssen vs Dufresne, 1852',
    description: 'Anderssen sacrificed his queen and finished with a double check and mate. Replay the 1852 Evergreen Game move by move with its key moments.',
    story: [
      'Adolf Anderssen, who had won the Immortal Game a year earlier, played this one in Berlin in 1852 against Jean Dufresne. It comes from the Evans Gambit, where White gives up a pawn on b4 for speed and a strong center.',
      'Both kings are in danger. Black threatens mate on g2, so White has to win with checks alone, and does.',
    ],
    moments: [
      { move: '4.b4', text: 'The Evans Gambit. White gives a pawn to gain time against the bishop and build a center.' },
      { move: '19.Rad1', text: 'A quiet move in the middle of the storm. It has been argued over ever since, because it sets a deep trap and leaves the knight on f3 hanging.' },
      { move: '21.Qxd7+', text: 'The queen goes, and the black king is pulled into the open.' },
      { move: '22.Bf5+', text: 'Double check from bishop and rook. The king must move, and mate follows two moves later.' },
    ],
  },
  'reti-tartakower': {
    name: 'Réti vs Tartakower',
    title: 'Réti vs Tartakower, 1910: Mate in 11 Moves',
    description: 'Richard Réti gave up his queen on move 9 and mated two moves later with a double check. Replay this famous 11-move miniature step by step.',
    story: [
      'Richard Réti and Savielly Tartakower, both later among the leading players in the world, played this short game in Vienna in 1910. It is a Caro-Kann in which Black goes pawn-hunting with the queen before the king is safe.',
      'The finish is the cleanest example of double check you will find. When two pieces give check at once, blocking or capturing one of them doesn’t help. The king has to move.',
    ],
    moments: [
      { move: '8.O-O-O', text: 'White castles, and the rook lands on the d-file behind the bishop and queen. The knight on e4 is left as bait.' },
      { move: '9.Qd8+', text: 'The queen sacrifice forces the king to d8, straight in front of the rook.' },
      { move: '10.Bg5+', text: 'Double check from bishop and rook. Either king move leads to mate.' },
      { move: '11.Bd8#', text: 'Mate. If the king had gone to e8 instead, 11.Rd8 would have been mate too.' },
    ],
  },
};
