/**
 * Openings to drill at /openings/<slug>. Each line is moves in SAN with {notes}
 * after the move they explain. A note only needs writing once per opening: other
 * lines through the same position show it too.
 *
 * Lines of one opening may split only where the opponent moves, so the reader
 * always has exactly one move to remember. `npm test` checks this and every move.
 */
export interface OpeningLine {
  id: string;
  name: string;
  moves: string;
  /** What to aim for from the final position. */
  plan: string;
}

export interface Opening {
  slug: string;
  name: string;
  side: 'w' | 'b';
  /** Shown in the list: what the reader answers, or starts with. */
  first: string;
  title: string;
  description: string;
  intro: string;
  ideas: string[];
  learn: { href: string; label: string };
  lines: OpeningLine[];
}

export const openings: Opening[] = [
  {
    slug: 'italian-game',
    name: 'Italian Game',
    side: 'w',
    first: '1.e4 e5 2.Nf3 Nc6 3.Bc4',
    title: 'Italian Game Trainer: Learn the Main Lines',
    description: 'Practice the Italian Game as White on a live board: the Giuoco Pianissimo, the Two Knights and the Nd4 trick, each move explained and then tested.',
    intro: 'The best first opening for White. Every move develops a piece or takes the center, and the bishop on c4 looks straight at f7.',
    ideas: [
      'Castle early, then build slowly with c3 and d3.',
      'Keep the bishop on the a2 to g8 diagonal. If it is chased, go to b3 or c2.',
      'Push d4 later, once your pieces are ready for it.',
    ],
    learn: { href: '/lessons/popular-openings/italian-game', label: 'Read the Italian Game lesson' },
    lines: [
      {
        id: 'giuoco-pianissimo',
        name: 'Quiet Italian',
        moves: 'e4 {Takes the center and opens lines for the queen and bishop.} e5 Nf3 {Develops and attacks the pawn on e5.} Nc6 Bc4 {Aims at f7, the weakest square near the black king.} Bc5 c3 {Prepares d4 later and gives the bishop a retreat on c2.} Nf6 d3 {Protects e4. Slow and solid.} d6 O-O {King safe before anything else.} O-O h3 {Keeps the bishop and the knight out of g4.} a6 Bb3 {Steps back before ...b5 or ...Na5 can chase it.} Ba7 Re1 {Supports e4, so d4 becomes possible.}',
        plan: 'Bring the b1 knight round by d2 and f1 to g3, then look for d4.',
      },
      {
        id: 'two-knights',
        name: 'Two Knights Defense',
        moves: 'e4 e5 Nf3 Nc6 Bc4 Nf6 d3 {Protects e4 calmly. Ng5 is sharper, but Black has good answers.} Be7 O-O {King safe before anything else.} O-O Re1 {Guards e4 once more and frees f1 for the knight.} d6 c3 {Makes a home on c2 for the bishop.} Na5 Bb5 {Don’t let the knight take your good bishop.} a6 Ba4 {Step back and keep the bishop. ...b5 will only push it to a better square.} b5 Bc2 {Safe, and it supports e4.}',
        plan: 'Play Nbd2, Nf1 and Ng3, then break with d4.',
      },
      {
        id: 'nd4-trick',
        name: 'The ...Nd4 trick',
        moves: 'e4 e5 Nf3 Nc6 Bc4 Nd4 Nxd4 {Just take it. Grabbing e5 instead runs into ...Qg5.} exd4 O-O {Develop. Black moved the knight twice only to trade it.} d6 c3 {Opens the center while you are ahead in development.} dxc3 Nxc3 {Recaptures with a new piece in play.}',
        plan: 'You are well ahead in development. Play d4 and open the game before Black castles.',
      },
    ],
  },
  {
    slug: 'ruy-lopez',
    name: 'Ruy Lopez',
    side: 'w',
    first: '1.e4 e5 2.Nf3 Nc6 3.Bb5',
    title: 'Ruy Lopez Trainer: Practice the Spanish',
    description: 'Drill the Ruy Lopez as White: the Closed main line, the Berlin Defense and the Tarrasch Trap. Learn each move, then play it from memory.',
    intro: 'Also called the Spanish. White puts pressure on the knight that guards e5 and keeps it for the whole game.',
    ideas: [
      'The threat to e5 is slow, but it never goes away.',
      'Build the center with c3 and d4.',
      'The bishop retreats by a4 and b3, and stays on a useful diagonal.',
    ],
    learn: { href: '/lessons/popular-openings/ruy-lopez', label: 'Read the Ruy Lopez lesson' },
    lines: [
      {
        id: 'closed',
        name: 'Closed main line',
        moves: 'e4 {Takes the center.} e5 Nf3 {Attacks e5.} Nc6 Bb5 {Leans on the knight that defends e5.} a6 Ba4 {Keeps the pressure.} Nf6 O-O {Offers e4. If Black takes it, the open e-file helps you.} Be7 Re1 {Now e4 is protected, so e5 is really in danger.} b5 Bb3 {The bishop finds a new target: f7.} d6 c3 {Prepares d4 and saves the bishop from ...Na5.} O-O h3 {Stops ...Bg4 before you play d4.}',
        plan: 'Play d4 to take the center, then bring the b1 knight to g3 by d2 and f1.',
      },
      {
        id: 'berlin',
        name: 'Berlin Defense',
        moves: 'e4 e5 Nf3 Nc6 Bb5 Nf6 O-O {Castle and let Black take e4. You will win it back.} Nxe4 Re1 {Simple and strong: attack the knight and win the pawn back.} Nd6 Nxe5 {Pawn regained, and the e-file is open.} Be7 Bf1 {The bishop goes home, out of the d6 knight’s reach.} Nxe5 Rxe5 {The rook stands well in the middle.} O-O d4 {Takes space and frees the bishop on c1.}',
        plan: 'Develop with Nc3 and Bf4. Your pieces come out more easily than Black’s.',
      },
      {
        id: 'tarrasch-trap',
        name: 'The Tarrasch Trap',
        moves: 'e4 e5 Nf3 Nc6 Bb5 d6 d4 {Hit the center while the c6 knight is pinned.} Bd7 Nc3 {Develops and guards e4.} Nf6 O-O {King safe, and the rook is ready for e1.} Be7 Re1 {A quiet move that sets a trap: castling now loses a pawn.} O-O Bxc6 {Removes the knight that guards e5.} Bxc6 dxe5 {Opens the d-file.} dxe5 Qxd8 {Trade queens so the back rank becomes a problem.} Raxd8 Nxe5 {Wins the pawn. If Black takes on e4, pieces there get pinned on the e-file.}',
        plan: 'You are a pawn up. If Black takes on e4, look for tactics on the open e-file.',
      },
    ],
  },
  {
    slug: 'scotch-game',
    name: 'Scotch Game',
    side: 'w',
    first: '1.e4 e5 2.Nf3 Nc6 3.d4',
    title: 'Scotch Game Trainer: Openings for White',
    description: 'Learn the Scotch Game as White with three lines to play from memory, against Bc5, Nf6 and the early queen move Qh4. Every move explained.',
    intro: 'White opens the center on move three. There is less to memorize than in the Ruy Lopez, and the pieces come out quickly.',
    ideas: [
      'Open the center at once and use the space.',
      'The knight on d4 is strong, so support it with Be3 and c3.',
      'When Black brings the queen out early, develop while attacking it.',
    ],
    learn: { href: '/guides/best-chess-openings-for-beginners', label: 'Compare openings for beginners' },
    lines: [
      {
        id: 'classical',
        name: 'Classical, ...Bc5',
        moves: 'e4 {Takes the center.} e5 Nf3 {Attacks e5.} Nc6 d4 {Opens the center straight away.} exd4 Nxd4 {The knight is strong in the middle.} Bc5 Be3 {Protects d4 and sets up a threat to the bishop on c5.} Qf6 c3 {A third guard for the knight.} Nge7 Bc4 {Develops towards f7 and gets ready to castle.}',
        plan: 'Castle, then use your extra space in the center with f4 or Nd2.',
      },
      {
        id: 'mieses',
        name: 'Mieses, ...Nf6',
        moves: 'e4 e5 Nf3 Nc6 d4 exd4 Nxd4 Nf6 Nxc6 {Gives Black doubled pawns and clears the way for e5.} bxc6 e5 {Chases the knight.} Qe7 Qe2 {Protects e5. Both queens look odd, but this is the main line.} Nd5 c4 {Hits the knight again and gains space.}',
        plan: 'Keep the e5 pawn, as it cramps Black. Develop with b3, Bb2 and Nd2.',
      },
      {
        id: 'steinitz',
        name: 'Early queen, ...Qh4',
        moves: 'e4 e5 Nf3 Nc6 d4 exd4 Nxd4 Qh4 Nc3 {Guards e4 with a developing move.} Bb4 Be2 {Offers the pawn to get ahead in development.} Qxe4 Nb5 {Threatens Nxc7+, forking king and rook.} Bxc3+ bxc3 {Opens the a3 to f8 diagonal for your other bishop.} Kd8 O-O {Your king is safe. Black’s can no longer castle.}',
        plan: 'Attack the king in the middle with Re1 and Bf3 while the black queen is short of squares.',
      },
    ],
  },
  {
    slug: 'queens-gambit',
    name: 'Queen’s Gambit',
    side: 'w',
    first: '1.d4 d5 2.c4',
    title: 'Queen’s Gambit Trainer: Practice as White',
    description: 'Practice the Queen’s Gambit as White: Declined, Accepted, the Slav, and how to punish Black for holding the pawn. Learn the moves, then test yourself.',
    intro: 'White offers a side pawn to pull Black’s d-pawn away from the center. It isn’t a true gambit, because Black can’t safely keep the pawn.',
    ideas: [
      'Trade your c-pawn for Black’s central d-pawn.',
      'If Black takes on c4, play e3 and win it back.',
      'Put a rook on the c-file, which often opens.',
    ],
    learn: { href: '/lessons/popular-openings/queens-gambit', label: 'Read the Queen’s Gambit lesson' },
    lines: [
      {
        id: 'declined',
        name: 'Declined',
        moves: 'd4 {Takes the center with a pawn the queen protects.} d5 c4 {Challenges d5 from the side.} e6 Nc3 {More pressure on d5.} Nf6 Bg5 {Pins the knight that guards d5.} Be7 e3 {Supports d4 and opens the way for the f1 bishop.} O-O Nf3 {Develops and controls e5.} Nbd7 Rc1 {The c-file will open sooner or later.} c6 Bd3 {Points at h7. Castling comes next.}',
        plan: 'Castle, then choose: push e4 in the center or play for pressure on the c-file.',
      },
      {
        id: 'accepted',
        name: 'Accepted',
        moves: 'd4 d5 c4 dxc4 e3 {Opens the bishop’s path to c4.} Nf6 Bxc4 {Pawn regained, bishop well placed.} e6 Nf3 {Develops and gets ready to castle.} c5 O-O {King safe before the center opens.} a6 Bb3 {Steps back before ...b5 gains time on it.}',
        plan: 'Play Nc3 and Qe2, then push e4 to use your center.',
      },
      {
        id: 'greedy',
        name: 'Black keeps the pawn',
        moves: 'd4 d5 c4 dxc4 e3 b5 a4 {Undermine the pawn chain at once.} c6 axb5 {Opens the a-file.} cxb5 Qf3 {Attacks the rook on a8, and it can’t be saved without giving up a piece.}',
        plan: 'You win material on the long diagonal. Take it, then develop calmly.',
      },
      {
        id: 'slav',
        name: 'Slav Defense',
        moves: 'd4 d5 c4 c6 Nf3 {Develops and controls e5.} Nf6 Nc3 {Pressure on d5.} dxc4 a4 {Stops ...b5 from holding the pawn.} Bf5 e3 {Now the bishop can take on c4.} e6 Bxc4 {Pawn back, piece out.} Bb4 O-O {A comfortable position for White.}',
        plan: 'Aim for e4 with Qe2 and Rd1. That push also shuts the f5 bishop out.',
      },
    ],
  },
  {
    slug: 'london-system',
    name: 'London System',
    side: 'w',
    first: '1.d4 d5 2.Bf4',
    title: 'London System Trainer: Learn the Setup',
    description: 'Drill the London System as White against its most common replies: ...e6, an early ...Qb6 and the King’s Indian setup. Each move is explained first.',
    intro: 'The same solid setup against almost anything: pawns on d4, e3 and c3 with the bishop already outside them on f4.',
    ideas: [
      'Bring the bishop to f4 before playing e3, or it gets stuck.',
      'Make a pyramid of pawns on c3, d4 and e3.',
      'Put a knight on e5 when you can and attack the king.',
    ],
    learn: { href: '/lessons/popular-openings/london-system', label: 'Read the London System lesson' },
    lines: [
      {
        id: 'main',
        name: 'Main setup',
        moves: 'd4 {Takes the center.} d5 Bf4 {Out before e3 shuts it in.} Nf6 e3 {Supports d4 and opens the f1 bishop.} c5 c3 {Completes the pyramid, so d4 is rock solid.} Nc6 Nd2 {Leaves c3 to the pawn and watches e4.} e6 Ngf3 {Both knights work together over e5 and e4.} Bd6 Bg3 {Let Black trade. Retaking opens the h-file for your rook.} O-O Bd3 {Aims at h7, next to the king.}',
        plan: 'Plant a knight on e5, support it with f4, and attack on the kingside.',
      },
      {
        id: 'early-qb6',
        name: 'Early ...Qb6',
        moves: 'd4 d5 Bf4 c5 e3 {Protects d4 and opens the f1 bishop.} Nc6 c3 {Protects d4 again and covers b4.} Qb6 Qb3 {Meets the threat to b2 and offers a queen trade.} c4 Qc2 {The queen is safe and controls e4 and f5.} g6 Nf3 {Develops and watches e5.} Bf5 Qc1 {Sidesteps the bishop and still guards b2.}',
        plan: 'Black’s queenside is locked, so play in the center with Nbd2 and the push b3 or e4.',
      },
      {
        id: 'kings-indian-setup',
        name: 'Against ...g6',
        moves: 'd4 Nf6 Bf4 {The same bishop move works here.} g6 e3 {Solid. It blunts the bishop coming to g7.} Bg7 Nf3 {Controls e5.} O-O Be2 {Modest but right: on d3 the bishop would only hit the g6 pawn.} d6 h3 {Gives the f4 bishop a hiding place on h2.} Nbd7 O-O {Everything is developed towards safety.}',
        plan: 'Expand with c4 and Nc3 on the queenside, where you have more space.',
      },
    ],
  },
  {
    slug: 'sicilian-defense',
    name: 'Sicilian Defense',
    side: 'b',
    first: '1.e4 c5',
    title: 'Sicilian Defense Trainer: Learn the Dragon',
    description: 'Practice the Sicilian Defense as Black: the Dragon against the main line, plus answers to the Alapin, the Smith-Morra and Bb5+. Play each from memory.',
    intro: 'Black’s most popular fighting answer to 1.e4. This trainer teaches the Dragon, where the bishop on g7 rules the long diagonal.',
    ideas: [
      'Trade your c-pawn for White’s d-pawn, then use the half-open c-file.',
      'The g7 bishop is your best piece. Look after it.',
      'When both sides attack, speed matters more than pawns.',
    ],
    learn: { href: '/lessons/popular-openings/sicilian-defense', label: 'Read the Sicilian Defense lesson' },
    lines: [
      {
        id: 'dragon',
        name: 'Dragon main line',
        moves: 'e4 c5 {Fights for d4 from the side.} Nf3 d6 {Controls e5 and prepares ...Nf6.} d4 cxd4 {A side pawn for a center pawn is a good trade.} Nxd4 Nf6 {Attacks e4, so White must defend it.} Nc3 g6 {The Dragon: the bishop is heading for g7.} Be3 Bg7 {Looks down the whole long diagonal.} f3 O-O {King safe before White’s attack starts.} Qd2 Nc6 {Develops and challenges the knight on d4.}',
        plan: 'White often castles queenside and attacks on the h-file. Answer with ...Bd7 and ...Rc8 down the c-file.',
      },
      {
        id: 'alapin',
        name: 'Alapin, 2.c3',
        moves: 'e4 c5 c3 Nf6 {Hits e4 while c3 is taken from White’s knight.} e5 Nd5 {A good square, as White can’t play Nc3 yet.} d4 cxd4 {Opens the c-file.} Nf3 Nc6 {Develops and eyes the center.} cxd4 d6 {Chip away at the pawn on e5.} Bc4 Nb6 {Moves with an attack on the bishop.}',
        plan: 'Trade on e5 and develop your c8 bishop to g4 or f5. White’s center becomes a target.',
      },
      {
        id: 'smith-morra',
        name: 'Smith-Morra Gambit',
        moves: 'e4 c5 d4 cxd4 {Take it.} c3 Nf6 {Decline the second pawn and hit e4. It reaches an Alapin position.} e5 Nd5 {The knight is hard to chase away from here.} Qxd4 e6 {Protects the knight and opens the f8 bishop.} Nf3 Nc6 {Develops with an attack on the queen.} Qe4 d6 {Challenges e5 before White settles in.}',
        plan: 'Trade on e5 if you can, then finish with ...Be7 and castle. The gambit has been avoided.',
      },
      {
        id: 'moscow',
        name: 'Moscow, 3.Bb5+',
        moves: 'e4 c5 Nf3 d6 Bb5+ Bd7 {The simplest block: offer the trade.} Bxd7+ Qxd7 {Keeps the pawns healthy and develops.} O-O Nc6 {Controls d4.} c3 Nf6 {Hits e4 before White plays d4.} Re1 e6 {Solid. ...Be7 and castling follow.}',
        plan: 'Castle, then challenge White’s center with ...d5 when it comes.',
      },
    ],
  },
  {
    slug: 'caro-kann',
    name: 'Caro-Kann Defense',
    side: 'b',
    first: '1.e4 c6',
    title: 'Caro-Kann Trainer: Practice as Black',
    description: 'Drill the Caro-Kann Defense as Black in three lines: the Classical, the Advance and the Exchange. See the reason for each move, then play from memory.',
    intro: 'A solid answer to 1.e4. Black supports d5 with a pawn, and the light-squared bishop gets out before ...e6.',
    ideas: [
      'Play ...d5 on move two and fight for the center.',
      'Get the c8 bishop out before playing ...e6.',
      'You will often have the better pawns in the endgame.',
    ],
    learn: { href: '/lessons/popular-openings/caro-kann', label: 'Read the Caro-Kann lesson' },
    lines: [
      {
        id: 'classical',
        name: 'Classical',
        moves: 'e4 c6 {Gets ready to support ...d5.} d4 d5 {Challenges e4.} Nc3 dxe4 {Gives up the center for easy development.} Nxe4 Bf5 {Out before ...e6, and it attacks the knight.} Ng3 Bg6 {Keeps the bishop on its diagonal.} h4 h6 {Makes a hole on h7. Otherwise h5 traps the bishop.} Nf3 Nd7 {Stops White’s knight from landing on e5.} h5 Bh7 {Just in time.} Bd3 Bxd3 {A fair trade. White’s bishop was good too.} Qxd3 e6 {Now the pawn move is fine, as the bishop is already out.}',
        plan: 'Develop with ...Ngf6 and ...Be7, then castle. Break with ...c5 later.',
      },
      {
        id: 'advance',
        name: 'Advance',
        moves: 'e4 c6 d4 d5 e5 Bf5 {The big plus over the French: this bishop is free.} Nf3 e6 {Solid, now that the bishop is outside.} Be2 c5 {Hit the base of the pawn chain, even at the cost of a move.} Be3 Nd7 {Supports c5 and leaves c6 open.} O-O Ne7 {The knight comes out without blocking anything.}',
        plan: 'Put a knight on c6 and keep up the pressure on d4.',
      },
      {
        id: 'exchange',
        name: 'Exchange',
        moves: 'e4 c6 d4 d5 exd5 cxd5 {Retake with the c-pawn to keep a center pawn.} Bd3 Nc6 {Attacks d4.} c3 Nf6 {Develops and controls e4.} Bf4 Bg4 {Out before ...e6 again.} Qb3 Qd7 {Protects b7 and connects the pieces.} Nd2 e6 {Opens the way for ...Bd6.}',
        plan: 'Trade the f4 bishop with ...Bd6, castle, and push the b-pawn to b4 against c3.',
      },
    ],
  },
  {
    slug: 'french-defense',
    name: 'French Defense',
    side: 'b',
    first: '1.e4 e6',
    title: 'French Defense Trainer: Lines for Black',
    description: 'Practice the French Defense as Black against the Advance, the Exchange, the Classical and the Tarrasch. Learn why each move works, then test your memory.',
    intro: 'Black lets White have the center, then attacks it with ...c5. Solid, and full of counterplay.',
    ideas: [
      'Attack the pawn on d4 with everything: ...c5, ...Nc6 and ...Qb6.',
      'The c8 bishop is your problem piece. Trade it or free it later.',
      'When White’s pawn is on e5, ...f6 is a second way to break the chain.',
    ],
    learn: { href: '/lessons/popular-openings/french-defense', label: 'Read the French Defense lesson' },
    lines: [
      {
        id: 'advance',
        name: 'Advance',
        moves: 'e4 e6 {Prepares ...d5.} d4 d5 {Challenges e4.} e5 c5 {Hit the base of the chain right away.} c3 Nc6 {A second attacker on d4.} Nf3 Qb6 {A third, and it also looks at b2.} Be2 cxd4 {Fixes the target on d4.} cxd4 Nge7 {On its way to f5 to attack d4 again.} Nc3 Nf5 {Every piece points at d4.}',
        plan: 'Keep d4 under attack so White is tied down. Develop with ...Bd7 and ...Be7.',
      },
      {
        id: 'exchange',
        name: 'Exchange',
        moves: 'e4 e6 d4 d5 exd5 exd5 {The problem bishop on c8 is free now.} Nf3 Nf6 {Simple development.} Bd3 Bd6 {Mirrors White’s good bishop.} O-O O-O {Equal and healthy.} Bg5 Bg4 {Pin for pin.}',
        plan: 'The position is even. Use the open e-file and play ...c6 and ...Nbd7.',
      },
      {
        id: 'classical',
        name: 'Classical, 3.Nc3',
        moves: 'e4 e6 d4 d5 Nc3 Nf6 {Puts the question to e4.} Bg5 Be7 {Breaks the pin.} e5 Nfd7 {Steps back, and it will support ...c5.} Bxe7 Qxe7 {White’s good dark-squared bishop is gone.} f4 O-O {King first.} Nf3 c5 {The key French break.}',
        plan: 'Play ...Nc6 and press on d4. ...f6 is your second break.',
      },
      {
        id: 'tarrasch',
        name: 'Tarrasch, 3.Nd2',
        moves: 'e4 e6 d4 d5 Nd2 Nf6 {Invites e5, which gives you something to attack.} e5 Nfd7 {Ready to support ...c5.} Bd3 c5 {Hits d4.} c3 Nc6 {More pressure on d4.} Ne2 cxd4 {Opens the c-file and fixes d4.} cxd4 f6 {Attacks the front of the chain too.}',
        plan: 'After exf6 Nxf6 your pieces come alive. Aim for ...Bd6, castling and later ...e5.',
      },
    ],
  },
  {
    slug: 'scandinavian-defense',
    name: 'Scandinavian Defense',
    side: 'b',
    first: '1.e4 d5',
    title: 'Scandinavian Defense Trainer for Black',
    description: 'Learn the Scandinavian Defense as Black: the main line with ...Qa5, the quiet 3.Nf3, and what to do if White pushes past. Few moves, easy to remember.',
    intro: 'Black hits the e4 pawn on move one. White has few ways to avoid it, so there is little to memorize.',
    ideas: [
      'Your queen comes out early, so give it a safe square on a5.',
      'The pawns on c6 and e6 make a solid wall.',
      'Bring the c8 bishop out before playing ...e6.',
    ],
    learn: { href: '/lessons/popular-openings/scandinavian-defense', label: 'Read the Scandinavian lesson' },
    lines: [
      {
        id: 'main',
        name: 'Main line, ...Qa5',
        moves: 'e4 d5 {Challenge the center at once.} exd5 Qxd5 {Take back.} Nc3 Qa5 {Safe here, and once White plays d4 it pins the knight on c3.} d4 Nf6 {Develops towards the center.} Nf3 c6 {Gives the queen a way home and guards d5.} Bc4 Bf5 {Out before the pawn wall closes.} Bd2 e6 {The wall is complete.}',
        plan: 'Watch for discovered attacks from the d2 bishop: ...Qc7 or ...Qd8 is a safe retreat. Then ...Be7 and castle.',
      },
      {
        id: 'nf3',
        name: 'Quiet 3.Nf3',
        moves: 'e4 d5 exd5 Qxd5 Nf3 Bg4 {With no Nc3, there is time to pin the knight.} Be2 Nc6 {Fast development, looking at d4.} d4 O-O-O {King safe and a rook on the d-file in one move.}',
        plan: 'You have active pieces and pressure on d4. Play ...e5 or ...Nf6 next.',
      },
      {
        id: 'push',
        name: 'White pushes 2.e5',
        moves: 'e4 d5 e5 Bf5 {A French Defense with the bad bishop already out.} d4 e6 {Solid.} Nf3 c5 {Attack the base of the chain.} c3 Nc6 {A second attacker on d4.}',
        plan: 'Play ...Qb6 and ...Nge7 and lean on d4.',
      },
    ],
  },
  {
    slug: 'kings-indian-defense',
    name: 'King’s Indian Defense',
    side: 'b',
    first: '1.d4 Nf6 2.c4 g6',
    title: 'King’s Indian Defense Trainer for Black',
    description: 'Practice the King’s Indian Defense as Black: the Classical main line, the Exchange and the Sämisch. See why each move works, then play them from memory.',
    intro: 'Black lets White build a big center, castles quickly, and then strikes back with ...e5 and a kingside attack.',
    ideas: [
      'Get your king safe in five moves, then hit back with ...e5.',
      'When White closes the center with d5, attack on the kingside with ...f5.',
      'White will be quick on the queenside, so don’t waste time.',
    ],
    learn: { href: '/lessons/popular-openings/kings-indian-defense', label: 'Read the King’s Indian lesson' },
    lines: [
      {
        id: 'classical',
        name: 'Classical main line',
        moves: 'd4 Nf6 {Stops e4 for now and keeps your options open.} c4 g6 {The bishop is going to g7.} Nc3 Bg7 {Aims at the center from a distance.} e4 d6 {Stops e5 and prepares your own ...e5.} Nf3 O-O {Safe already.} Be2 e5 {The strike. Taking the pawn gains White nothing.} O-O Nc6 {Asks White to decide what to do with d4.} d5 Ne7 {Heads for the kingside, where you will attack.}',
        plan: 'Move the f6 knight, push ...f5, and roll the pawns at White’s king.',
      },
      {
        id: 'exchange',
        name: 'Exchange on e5',
        moves: 'd4 Nf6 c4 g6 Nc3 Bg7 e4 d6 Nf3 O-O Be2 e5 dxe5 dxe5 {Don’t worry about the queen trade.} Qxd8 Rxd8 {The rook takes over the open file.} Nxe5 Nxe4 {The point: the g7 bishop now attacks the e5 knight.} Nxe4 Bxe5 {Material is level and your pieces are active.}',
        plan: 'Equal, with a strong bishop. Develop with ...Nc6 and aim a knight at d4.',
      },
      {
        id: 'samisch',
        name: 'Sämisch, 5.f3',
        moves: 'd4 Nf6 c4 g6 Nc3 Bg7 e4 d6 f3 O-O {Castle as usual.} Be3 e5 {The same strike works here.} d5 Nh5 {Clears the way for the f-pawn.} Qd2 f5 {Attack before White’s own attack gets going.}',
        plan: 'Keep pressure on e4 and develop with ...Nd7. White may castle queenside, so be ready to switch sides.',
      },
    ],
  },
  {
    slug: 'queens-gambit-declined',
    name: 'Queen’s Gambit Declined',
    side: 'b',
    first: '1.d4 d5 2.c4 e6',
    title: 'Queen’s Gambit Declined Trainer for Black',
    description: 'A solid answer to 1.d4 to practice as Black: the main line, the Exchange Variation and a plan against the London. Moves explained, then tested.',
    intro: 'The classic way to meet 1.d4. Black holds the center with pawns on d5 and e6 and gets every piece to a sensible square.',
    ideas: [
      'Hold d5. It is the anchor of your position.',
      'Break free with ...c5 once you have castled.',
      'The c8 bishop often comes out by ...b6 and ...Bb7.',
    ],
    learn: { href: '/guides/best-chess-openings-for-black', label: 'Compare openings for Black' },
    lines: [
      {
        id: 'main',
        name: 'Main line',
        moves: 'd4 d5 {Takes an equal share of the center.} c4 e6 {Protects d5 and opens the f8 bishop.} Nc3 Nf6 {Another guard for d5.} Bg5 Be7 {Breaks the pin.} e3 O-O {King safe.} Nf3 h6 {Asks the bishop where it is going.} Bh4 b6 {Finds the c8 bishop a home on b7.}',
        plan: 'Play ...Bb7 and ...Nbd7, then break with ...c5.',
      },
      {
        id: 'exchange',
        name: 'Exchange Variation',
        moves: 'd4 d5 c4 e6 Nc3 Nf6 cxd5 exd5 {Opens the diagonal for the c8 bishop.} Bg5 Be7 {Breaks the pin.} e3 O-O {King safe.} Bd3 Nbd7 {Supports f6 and heads for f8 or c5.} Qc2 Re8 {Takes the half-open e-file and frees f8 for the knight.}',
        plan: 'Play ...c6 and ...Nf8, then put a knight on e4 when you can.',
      },
      {
        id: 'london',
        name: 'Against the London',
        moves: 'd4 d5 Bf4 Nf6 {Develop first.} e3 c5 {Hit d4 early, before White is settled.} c3 Nc6 {More pressure on d4.} Nd2 e6 {Opens the f8 bishop.} Ngf3 Bd6 {Offers to trade White’s best piece.} Bg3 O-O {Comfortable equality.}',
        plan: 'Complete development with ...b6 and ...Bb7. Trade on g3 when it suits you.',
      },
    ],
  },
];
