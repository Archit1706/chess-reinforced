/**
 * The lesson curriculum: modules and their markdown lessons. Every ```chess and
 * ```quiz block is verified by the test suite (tests/content.test.ts).
 */
export const modules = [
    // === BEGINNER MODULES ===
    {
      slug: 'piece-movement',
      title: 'Piece Movement',
      description: 'Learn how each piece moves and captures',
      level: 'beginner',
      order: 1,
      icon: 'Swords',
      lessons: [
        {
          slug: 'pawn-movement',
          title: 'The Pawn',
          description: 'Learn pawn movement, capturing, en passant, and promotion',
          content: `# The Pawn

Pawns are little, but they decide most games. Each side starts with eight of them.

## Push it

\`\`\`chess
mode: interactive
fen: 4k3/8/8/8/8/8/4P3/4K3 w - - 0 1
solution: e4 e3
goal: Move the e-pawn forward
hint: A pawn on its starting square may step one or two squares straight ahead.
success: That's it — a pawn moves straight forward, one or two squares from home.
caption: Your move — push the e-pawn one square (or two, from its starting rank).
\`\`\`

A pawn moves **only forward**, one square at a time. From its starting row it can choose **one square or two** — but never after that.

## Capture diagonally

\`\`\`chess
mode: interactive
fen: 4k3/8/8/3p4/4P3/8/8/4K3 w - - 0 1
solution: exd5
goal: Capture the black pawn
hint: Pawns capture diagonally, never straight ahead.
success: Exactly — exd5. A pawn captures on the diagonal.
caption: Your move — capture the d5-pawn with exd5.
\`\`\`

Pawns *move* straight but *capture* on the diagonal. The piece directly in front of a pawn is safe from it.

## Reach the end → promote

\`\`\`chess
mode: animate
fen: 4k3/P7/8/8/8/8/8/4K3 w - - 0 1
moves: a8=Q
caption: A pawn that reaches the last rank turns into a queen (or rook, bishop, knight).
\`\`\`

## En passant

If an opponent's pawn jumps two squares and lands beside yours, you may capture it **in passing**, on the next move only, as if it had moved one square. It has [its own lesson](/lessons/special-moves/en-passant).

## Try it: which pawn can be taken?

\`\`\`chess
mode: interactive
fen: 4k3/8/8/3pp3/3P4/8/8/4K3 w - - 0 1
solution: dxe5
goal: Take the pawn you are allowed to take
hint: One black pawn is straight ahead. The other is on the diagonal.
success: The pawn in front of you blocks the way. The one on the diagonal can be taken.
\`\`\`

## Challenge: pawn war!

\`\`\`chess
mode: interactive
respond: true
target: promote
fen: 4k3/pppp4/8/8/8/8/PPPP4/4K3 w - - 0 1
caption: Four pawns each. Push, capture, and race to promote — the board fights back!
\`\`\`

That's the whole pawn. Small steps, diagonal bite, and a queen waiting at the finish line.

\`\`\`quiz
question: A black pawn stands directly in front of your pawn. What can your pawn do?
option: Capture it
option: Jump over it
option: Nothing straight ahead; it can only capture diagonally
answer: 3
explain: Pawns move straight and capture diagonally, so two pawns face to face block each other.
\`\`\`
`,
          order: 1,
          difficulty: 1,
          estimatedMinutes: 10,
        },
        {
          slug: 'knight-movement',
          title: 'The Knight',
          description: 'Master the unique L-shaped movement of the knight',
          content: `# The Knight

The trickster of the board: it jumps, it twists, and beginners *always* forget where it can go.

## Try the L-shape

\`\`\`chess
mode: interactive
fen: 4k3/8/8/3N4/8/8/8/4K3 w - - 0 1
caption: Drag the knight. Two squares one way, one perpendicular — eight possible landings.
\`\`\`

## It jumps over pieces

\`\`\`chess
mode: interactive
fen: 4k3/8/8/8/2pPp3/2PNP3/2PPP3/4K3 w - - 0 1
caption: Hemmed in by pawns? Doesn't matter — the knight is the only piece that hops.
\`\`\`

## Center vs corner

A knight on **d4 or e5** reaches eight squares. A knight on **a1** reaches just two. *"A knight on the rim is dim"* — keep them in the middle.

## Try it: what is really free?

Three pawns are in reach. Two of them are guarded.

\`\`\`chess
mode: interactive
fen: 4k3/1p3p2/2p1p3/8/3N4/1p6/8/4K3 w - - 0 1
solution: Nxb3
goal: Take the pawn that costs you nothing
hint: For each pawn, ask what could take your knight back.
wrong: Nxc6 | The b7-pawn takes your knight.
wrong: Nxe6 | The f7-pawn takes your knight.
success: Looking at what guards a piece, before you take it, is the most useful habit in chess.
\`\`\`

## See the fork

\`\`\`chess
mode: animate
fen: 4q1k1/8/8/8/4N3/8/8/6K1 w - - 0 1
moves: Nf6+ Kh8 Nxe8
autoplay: true
caption: Nf6+ checks the king AND attacks the queen — a knight fork.
\`\`\`

Knights are the slow, sneaky cousins of long-range pieces. Their gift is the **fork**: two attacks at once, with nothing able to block.

## Challenge: pawn hunt

\`\`\`chess
mode: interactive
respond: true
fen: 4k3/8/2p1p3/8/3N4/8/8/4K3 w - - 0 1
caption: Hop your knight around and capture both pawns — the board defends them!
\`\`\`

\`\`\`quiz
question: Your knight stands on a light square. After its next move it stands on:
option: A light square again
option: A dark square
option: Either one
answer: 2
explain: Every knight move changes the colour of the square. It is a quick way to check whether a knight can reach a square in one move.
\`\`\`
`,
          order: 2,
          difficulty: 1,
          estimatedMinutes: 10,
        },
        {
          slug: 'bishop-movement',
          title: 'The Bishop',
          description: 'Understand diagonal movement and bishop pairs',
          content: `# The Bishop

Long-range diagonal snipers. Quiet on a blocked board, devastating in the open.

## Slide it

\`\`\`chess
mode: interactive
fen: 4k3/8/8/3B4/8/8/8/4K3 w - - 0 1
caption: Drag the bishop — any distance, but only on diagonals.
\`\`\`

A bishop **stays on its color forever**. The d5-bishop above is a light-squared bishop, and it will only ever stand on a light square.

## Pairs are powerful

A light-squared bishop covers half the board, a dark-squared bishop covers the other half. Together, **the bishop pair** can attack every square — a long-term edge worth caring about.

## Open lines = bishop heaven

\`\`\`chess
mode: interactive
fen: 4k3/p6p/1p4p1/8/3B4/8/P1P3PP/4K3 w - - 0 1
caption: Try the bishop here — clear diagonals turn it into a monster.
\`\`\`

## Watch out for blockers

\`\`\`chess
mode: interactive
fen: 4k3/8/4p3/4P3/8/8/8/B3K3 w - - 0 1
caption: The bishop's long diagonal ends at White's own pawn on e5. Bishops can't jump.
\`\`\`

When you trade a bishop, ask: *will my remaining bishop have open diagonals, or will my pawns block it?* Good bishops win games; bad bishops watch from the sidelines.

## Try it: what is really free?

\`\`\`chess
mode: interactive
fen: 4k3/6p1/7p/8/8/p7/8/2B1K3 w - - 0 1
solution: Bxa3
goal: Take the pawn that costs you nothing
hint: The bishop reaches two pawns. Which one has a friend?
wrong: Bxh6 | The g7-pawn takes your bishop.
success: Long-range pieces see far. Check what is guarded at the other end.
\`\`\`

## Challenge: diagonal sniper

\`\`\`chess
mode: interactive
respond: true
fen: 4k3/8/1p3p2/8/3B4/8/8/4K3 w - - 0 1
caption: Both pawns sit on your bishop's color. Pick them off — the board fights back!
\`\`\`

\`\`\`quiz
question: Your bishop is on a dark square, and an enemy pawn is on a light square. Can this bishop ever take it there?
option: Yes, in two moves
option: No, a bishop never changes colour
option: Only in the endgame
answer: 2
explain: A bishop stays on its own colour for the whole game. That is why two bishops work so well together.
\`\`\`
`,
          order: 3,
          difficulty: 1,
          estimatedMinutes: 8,
        },
        {
          slug: 'rook-movement',
          title: 'The Rook',
          description: 'Master straight-line movement and the power of connected rooks',
          content: `# The Rook

Heavy artillery on rails — worth about five pawns and ferocious on open lines.

## Straight lines, any distance

\`\`\`chess
mode: interactive
fen: 4k3/8/8/3R4/8/8/8/4K3 w - - 0 1
caption: Drag the rook — up, down, left, right, as far as it can see.
\`\`\`

## Open files are highways

\`\`\`chess
mode: interactive
fen: 3rk3/pp3ppp/8/8/8/8/PP3PPP/3R1K2 w - - 0 1
caption: The d-file is wide open — whoever owns it controls the position.
\`\`\`

## Try it: the seventh rank

From its seventh rank a rook attacks pawns from the side, where they can't protect each other.

\`\`\`chess
mode: interactive
fen: r5k1/ppp2ppp/8/8/8/8/PPP2PPP/3R2K1 w - - 0 1
solution: Rd7
goal: Attack a row of pawns
hint: The d-file is open. How far can you go safely?
wrong: Rd8+ | The rook on a8 takes yours.
success: Rooks love the seventh rank.
\`\`\`

## Castling involves the rook

The king slides two squares toward a rook, and the rook leaps over to the king's other side. The only move where **two pieces move at once**.

A rook in the opening is shy and clumsy. A rook in the endgame, on an open file, is the boss of the board.

## Challenge: sweep the seventh

\`\`\`chess
mode: interactive
respond: true
target: clear
fen: 4k3/2p2p2/8/8/8/8/8/3RK3 w - - 0 1
caption: Use ranks and files to round up Black's pawns — the board defends. Watch out for the king!
\`\`\`

\`\`\`quiz
question: When does a rook usually become strong?
option: On move two
option: When a file opens
option: Only after castling queenside
answer: 2
explain: Rooks need open lines. Early on, pawns are in the way.
\`\`\`
`,
          order: 4,
          difficulty: 1,
          estimatedMinutes: 8,
        },
        {
          slug: 'queen-movement',
          title: 'The Queen',
          description: 'Command the board with the most powerful piece',
          content: `# The Queen

The most powerful piece on the board — a rook and a bishop fused into one. Worth about **nine pawns**.

## Eight directions at once

\`\`\`chess
mode: interactive
fen: 4k3/8/8/3Q4/8/8/8/4K3 w - - 0 1
caption: Drag the queen — straight, diagonal, anywhere, any distance.
\`\`\`

## Resist the urge to attack early

\`\`\`chess
mode: animate
fen: rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1
moves: e4 e5 Qh5?! {Threatens the e5-pawn, but the queen is alone.} Nc6 {Black protects it and develops.} Bc4 g6 {Stops mate on f7 and chases the queen.} Qf3 Nf6 {Black has two knights out. White has moved the queen twice.}
caption: The early queen gave Black free moves.
\`\`\`

Bring the queen out **after** your knights and bishops. Otherwise the opponent develops by harassing your most valuable piece.

## Late-game terror

\`\`\`chess
mode: interactive
fen: 6k1/5ppp/8/8/8/8/5PPP/3Q2K1 w - - 0 1
caption: Once the board opens up, the queen rakes across files, ranks, and diagonals.
\`\`\`

Treat your queen like a sports car: amazing once the road is clear, but don't drive it into traffic on move three.

## Challenge: hunt the rook

\`\`\`chess
mode: interactive
respond: true
target: clear
fen: 4k3/8/8/r7/8/8/8/3QK3 w - - 0 1
caption: Win the rook without losing your queen. Checks that also attack the rook are the way.
\`\`\`

\`\`\`quiz
question: The queen moves like which two pieces together?
option: A rook and a knight
option: A rook and a bishop
option: A bishop and a king
answer: 2
explain: Straight lines and diagonals. The one thing a queen can't do is jump like a knight.
\`\`\`
`,
          order: 5,
          difficulty: 1,
          estimatedMinutes: 8,
        },
        {
          slug: 'king-movement',
          title: 'The King',
          description: 'Protect your king and activate it in the endgame',
          content: `# The King

The whole game revolves around this one piece. Lose it, and you lose — full stop.

## One square in any direction

\`\`\`chess
mode: interactive
fen: 4k3/8/8/3K4/8/8/8/8 w - - 0 1
caption: Drag the king — one square, any direction.
\`\`\`

Two kings can **never** stand on adjacent squares (a king can't move next to its enemy counterpart).

## Try it: a king can capture

\`\`\`chess
mode: interactive
fen: 4k3/8/8/2b5/8/3r4/4K3/8 w - - 0 1
solution: Kxd3
goal: Something is free. Take it
hint: The king may take any piece next to it, as long as nothing protects that piece.
success: Nothing guarded the rook. If a pawn or bishop had, taking it would have been illegal.
\`\`\`

## Castle early

\`\`\`chess
mode: animate
fen: rnbqk2r/ppp1bppp/3p1n2/4p3/2B1P3/3P1N2/PPP2PPP/RNBQK2R w KQkq - 0 5
moves: O-O
caption: One move tucks the king to safety and brings a rook toward the center.
\`\`\`

In the opening, your king is a target. **Get it to the corner** behind a wall of pawns, fast.

## In the endgame, march!

\`\`\`chess
mode: interactive
fen: 8/8/8/4k3/4P3/4K3/8/8 w - - 0 1
caption: With few pieces left, the king becomes a fighter — push it toward the center.
\`\`\`

The king has two lives: a frightened civilian in the opening, a brave general in the endgame.

## Challenge: escort the pawn home

\`\`\`chess
mode: interactive
respond: true
target: promote
fen: 8/8/8/4k3/8/3K4/4P3/8 w - - 0 1
caption: The classic endgame test — use your king to escort the pawn to promotion while Black's king tries to stop you.
\`\`\`

\`\`\`quiz
question: Can your king move next to the enemy king?
option: Yes, to attack it
option: No, never
option: Only in the endgame
answer: 2
explain: It would be moving into check. That rule is what makes the opposition work.
\`\`\`
`,
          order: 6,
          difficulty: 1,
          estimatedMinutes: 8,
        },
      ],
    },
    {
      slug: 'basic-tactics',
      title: 'Basic Tactics',
      description: 'Essential tactical patterns every player must know',
      level: 'beginner',
      order: 2,
      icon: 'Target',
      lessons: [
        {
          slug: 'forks',
          title: 'Forks',
          description: 'Attack two pieces at once with a single piece',
          content: `
# Forks

**One piece, two targets.** Your opponent has one move, so one of the targets falls. Forks win more material than any other tactic.

## Watch: a knight fork

\`\`\`chess
mode: animate
fen: 4q1k1/8/8/8/4N3/8/8/6K1 w - - 0 1
moves: Nf6+ {Check, and the same knight attacks the queen on e8.} Kh8 {The king has to deal with the check. There is no time to save the queen.} Nxe8 {A queen for nothing.}
caption: The check is what makes it work: the king must move first.
\`\`\`

Knights fork so well because nothing can block them, and because they attack pieces that can't attack them back.

## Try it: find the fork square

\`\`\`chess
mode: interactive
fen: 4r1k1/pp3p1p/8/3N4/8/8/PP3PPP/6K1 w - - 0 1
line: Nf6+ Kf8 Nxe8
goal: Win the rook with a fork
hint: Which square gives check to g8 and also touches e8?
wrong: Nc7 | Only one threat, so the rook has time to move. Here it even gives mate on e1.
success: Black can take the knight now, but a rook for a knight is a good trade.
\`\`\`

## Try it: pawns fork too

A pawn is the best forker of all, because it is happy to be exchanged for anything.

\`\`\`chess
mode: interactive
fen: 6k1/pp3ppp/2n1r3/8/3P4/5N2/PP3PPP/R5K1 w - - 0 1
line: d5 Re7 dxc6
goal: Fork two pieces with a pawn
hint: Your d-pawn attacks c6 and e6 from one square ahead.
success: The rook ran, so the knight went. Look for enemy pieces standing two files apart on the same rank.
\`\`\`

## A different case: two forks, one works

Both knight checks below hit something. Only one of them is safe.

\`\`\`chess
mode: interactive
fen: 2q3k1/pp3ppp/8/3N4/8/8/PP3PPP/6K1 w - - 0 1
line: Ne7+ Kf8 Nxc8
goal: Win the queen
hint: Before you jump, check whether a pawn guards the square.
wrong: Nf6+ | The g7-pawn takes the knight. A fork square has to be safe.
success: The right square, and nobody could take the knight there.
\`\`\`

## Before you fork, ask

1. Is the square **safe**?
2. Does one of the targets **have to** move, like a king in check?
3. After I take the second piece, **do I come out ahead**?

\`\`\`quiz
question: Your knight can fork a rook and a bishop, but a pawn guards the fork square. What do you do?
option: Play it anyway, because a fork always wins something
option: Look for a way to remove or distract that pawn first
option: Move the knight to the edge of the board
answer: 2
explain: If the pawn simply takes your knight, there is no fork. Getting rid of the guard first turns the idea into a real one.
\`\`\`
`,
          order: 1,
          difficulty: 2,
          estimatedMinutes: 15,
        },
        {
          slug: 'pins',
          title: 'Pins',
          description: 'Immobilize pieces by attacking through them',
          content: `
# Pins

A pinned piece can't move without exposing something more valuable behind it. It is stuck, and a stuck piece can be attacked again.

- **Absolute pin**: the king is behind it. Moving is illegal.
- **Relative pin**: a queen or rook is behind it. Moving is legal, but it usually costs a lot.

Only bishops, rooks and queens can pin, because only they attack along lines.

## Watch: pin it, then attack it with a pawn

\`\`\`chess
mode: animate
fen: 4k3/pp3ppp/8/4n3/8/8/PP3PPP/R5K1 w - - 0 1
moves: Re1 {The knight on e5 stands between the rook and the king. It can't move.} f6 {Black guards it, so taking it with the rook would lose the rook.} f4 {A pawn attacks it. A free knight would hop away. This one can't.} Kf7 {The king steps out of the pin, one move too late.} fxe5 {A knight for a pawn.}
caption: The pin holds the piece still. The pawn wins it.
\`\`\`

## Try it: pin the queen

\`\`\`chess
mode: interactive
fen: 6k1/pp4pp/8/3q4/8/8/PP3PPP/3B2K1 w - - 0 1
line: Bb3 Qxb3 axb3
goal: Win the queen for a bishop
hint: The queen and king stand on one diagonal. Get your bishop onto it, where a pawn protects it.
wrong: Bf3 | That attacks the queen, but the queen just moves away and takes a pawn.
success: The queen could take the bishop but not escape it. A queen for a bishop.
\`\`\`

## Try it: attack the pinned piece

You are Black. White's knight on e4 is pinned to the king.

\`\`\`chess
mode: interactive
flip: true
fen: 4r1k1/pp3ppp/8/8/4N3/3P4/PP2KPPP/8 b - - 0 1
line: f5 f3 fxe4
goal: Win the pinned knight
wrong: Rxe4+ | The d3-pawn takes back, and you lose a rook for a knight.
hint: Don't rush to take it. Attack it with your cheapest piece.
success: White could defend the knight, but not move it.
\`\`\`

## A different case: a pinned piece can't guard

The f7-pawn looks as if it protects g6. Does it?

\`\`\`chess
mode: interactive
fen: 5rk1/pp3p2/6p1/8/8/1B4Q1/PP3PPP/6K1 w - - 0 1
solution: Qxg6+
goal: Take a pawn that only looks protected
hint: What happens to Black's king if the f7-pawn moves?
success: The bishop on b3 pins the f7-pawn to the king, so it can't take back.
\`\`\`

## Watch: when a pin is not a pin

A relative pin can be broken if the piece has something better to do. This is Légal's Mate, about 250 years old.

\`\`\`chess
mode: animate
moves: e4 e5 Nf3 d6 Bc4 Bg4 {The bishop pins the knight to the queen. The knight can still move, at a price.} Nc3 g6? {Black relaxes, trusting the pin.} Nxe5! {The knight moves anyway and leaves the queen hanging.} Bxd1?? {Taking the queen loses. Black should take the knight and be a pawn down.} Bxf7+ {Check, and the king has one square.} Ke7 Nd5# {Mate with three minor pieces.}
caption: Against a relative pin, always look at checks before you believe it.
\`\`\`

\`\`\`quiz
question: A knight is pinned to its queen. Can it move?
option: No, that would be illegal
option: Yes, it is legal, but it leaves the queen to be taken
option: Only if it captures something
answer: 2
explain: Only a pin against the king makes moving illegal. Légal's Mate works because White's knight was allowed to move.
\`\`\`
`,
          order: 2,
          difficulty: 2,
          estimatedMinutes: 15,
        },
        {
          slug: 'skewers',
          title: 'Skewers',
          description: 'Force a valuable piece to move and win the one behind it',
          content: `# Skewers

A pin in **reverse**: the valuable piece is in *front*. You poke it, it runs, and you grab whatever was hiding behind.

## The classic rook skewer

\`\`\`chess
mode: animate
fen: 1q6/8/8/1k6/8/8/6K1/7R w - - 0 1
moves: Rb1+ Kc5 Rxb8
autoplay: true
caption: Rb1+ checks. The king has to move — and you swallow the queen on b8.
\`\`\`

## Pin vs skewer in one picture

| Pin | Skewer |
|---|---|
| Valuable piece **behind** | Valuable piece **in front** |
| Pinned piece can't move | Front piece *must* move |
| Locks pieces in place | Forces them off |

## Your turn — play the skewer

\`\`\`chess
mode: interactive
fen: 2q5/8/2k5/8/8/8/6K1/5R2 w - - 0 1
solution: Rc1+
goal: Skewer the king and queen
hint: Put your rook on the file that runs through the king to the queen — with check.
success: Rc1+ — the king must step off the c-file, and Rxc8 wins the queen.
caption: The king and queen share the c-file. Slide your rook onto it with check.
\`\`\`

## A different case: a bishop, and no check

The front piece doesn't have to be a king. It only has to be worth more than what stands behind it.

\`\`\`chess
mode: interactive
fen: r5k1/5pp1/7p/3q4/8/7P/PP3PP1/3B2K1 w - - 0 1
line: Bf3 Qxf3 gxf3
goal: Attack the queen with something behind it
hint: The queen on d5 and the rook on a8 stand on one long diagonal.
success: If the queen moves away, the rook falls. Here Black gave up the queen for the bishop instead.
\`\`\`

## Hunt for them

Every time you see the enemy king or queen on a long open line, ask: *"What's behind it? Can I check through to that piece?"* That's the skewer in one question.

\`\`\`quiz
question: What is the difference between a pin and a skewer?
option: In a skewer the more valuable piece is in front
option: A skewer needs a knight
option: A pin always gives check
answer: 1
explain: Same line, other order. In a pin the front piece can't leave. In a skewer it has to.
\`\`\`
`,
          order: 3,
          difficulty: 2,
          estimatedMinutes: 12,
        },
        {
          slug: 'discovered-attacks',
          title: 'Discovered Attacks',
          description: 'Unleash a hidden attack by moving a piece out of the way',
          content: `
# Discovered Attacks

You move **one** piece, and the piece behind it attacks too. Two attacks for one move.

## Watch: check in front, queen behind

\`\`\`chess
mode: animate
fen: 3q2k1/5n2/8/3B4/8/8/8/3R2K1 w - - 0 1
moves: Bxf7+ {The bishop takes with check. It also opens the d-file for the rook.} Kxf7 {Black may take the bishop, but the queen on d8 is attacked as well.} Rxd8 {Black could answer only one of the two threats.}
caption: The moving piece makes the loud threat. The piece behind it wins the prize.
\`\`\`

## Try it: discovered check

When the piece *behind* gives the check, the piece in front may do anything it likes for one move.

\`\`\`chess
mode: interactive
fen: r2k4/pp4pp/8/3B4/8/8/PP4PP/3RK3 w - - 0 1
solution: Bxb7+
goal: Move the bishop with discovered check, and take the most you safely can
hint: The bishop can take something on the long diagonal and still attack the rook.
wrong: Bg8+ | It is discovered check, but the bishop wins nothing there.
success: Check from the rook, and the bishop now attacks the a8-rook too. It falls next move.
\`\`\`

## A different case: it happens in the opening

Black copied White's moves one time too many. The e-file is full, but not for long.

\`\`\`chess
mode: interactive
fen: rnbqkb1r/pppp1ppp/5n2/4N3/8/8/PPPPQPPP/RNB1KB1R w KQkq - 4 5
line: Nc6+ Qe7 Nxe7
goal: Win the queen
hint: Your queen on e2 looks at the king on e8. Only your own knight is in the way.
wrong: Nxf7+ | Discovered check too, but only worth a pawn. The queen on d8 is a better target.
success: The knight goes where it attacks the queen while the king is in check. 1.e4 e5 2.Nf3 Nf6 3.Nxe5 Nxe4? 4.Qe2 Nf6?? 5.Nc6+ catches people every day.
\`\`\`

## Where to look

Look for **your own piece** standing between your rook, bishop or queen and something valuable. Then ask what that front piece could do if it had a free move.

\`\`\`quiz
question: Why is a discovered check so strong?
option: The piece that moves can attack or take something while the king is busy with the check
option: It is always checkmate
option: The king is not allowed to capture anything
answer: 1
explain: Your opponent has to answer the check, so the piece that moved gets a second turn.
\`\`\`
`,
          order: 4,
          difficulty: 3,
          estimatedMinutes: 15,
        },
        {
          slug: 'double-attack',
          title: 'The Double Attack',
          description: 'Create two threats at once so the opponent cannot parry both',
          content: `
# The Double Attack

Your opponent gets one move at a time. **Two threats in one move** means one of them works. A fork is one kind; the two threats can also be quite different things.

## Watch: check and a loose rook

\`\`\`chess
mode: animate
fen: r5k1/6pp/8/8/8/8/5PPP/3Q2K1 w - - 0 1
moves: Qd5+ {Check, and the queen looks along the diagonal at the rook on a8.} Kf8 {The king steps away.} Qxa8+ {Nobody was guarding the rook.}
caption: The rook was lost because it was loose, which means undefended.
\`\`\`

**Loose pieces drop off.** Before each move, look for enemy pieces that nobody protects. They are the targets.

## Try it: threaten mate and a piece

The two threats don't have to be captures.

\`\`\`chess
mode: interactive
fen: 5rk1/pp2bppp/8/8/6Q1/3B4/PP3PPP/6K1 w - - 0 1
line: Qe4 g6 Qxe7
wrong: Bxh7+ | This can work too, but you give up a bishop first. There is a move that risks nothing.
goal: Threaten mate and win a piece
hint: From one square your queen supports a mate on h7 and attacks the loose bishop.
success: Black stopped the mate, so the bishop went. Mate threats make excellent first halves.
\`\`\`

## A different case: you are the target

You are Black. White's queen has just gone to f3, where it attacks your rook **and** your knight. One move saves both.

\`\`\`chess
mode: interactive
flip: true
fen: r5k1/5pp1/7p/7n/8/5Q1P/5PP1/6K1 b - - 0 1
solution: Ra5
goal: Answer both threats with one move
hint: Move one of the attacked pieces to where it protects the other.
wrong: Nf6 | The knight is safe, but the queen takes the rook.
success: The rook left the diagonal and now guards the knight along the rank. That is the cure for a double attack.
\`\`\`

## Ask every move

*What is loose? What can hit it, and something else?*

\`\`\`quiz
question: What makes a piece a good target for a double attack?
option: It is far from its king
option: Nobody protects it
option: It has not moved yet
answer: 2
explain: A protected piece can often stay where it is. A loose one has to move or be defended, and there is only one move to do it.
\`\`\`
`,
          order: 5,
          difficulty: 2,
          estimatedMinutes: 12,
        },
        {
          slug: 'removing-the-defender',
          title: 'Removing the Defender',
          description: 'Capture or chase away the piece that holds the position together',
          content: `
# Removing the Defender

Some pieces are safe only because **one** friend guards them. Remove the guard and the piece falls.

## Watch: take the guard first

\`\`\`chess
mode: animate
fen: 6k1/pp3ppp/5n2/3b4/8/8/1B3PPP/3R2K1 w - - 0 1
moves: Bxf6 {The knight was the only piece protecting the bishop on d5.} gxf6 {Black takes back. That was the forced part.} Rxd5 {Now nobody protects it.}
caption: Taking the bishop first would have lost the rook to the knight.
\`\`\`

Most players ask *"Can I take that piece?"* Ask as well: *"What is each piece **doing**?"*

## Try it: a position from a real game

Black's knight on e4 is protected once. By what?

\`\`\`chess
mode: interactive
fen: 1r2kr2/pp3p1p/2b1p3/4N3/2P1n3/1N1B4/P3KP1P/6R1 w - - 5 22
line: Nxc6 bxc6 Bxe4
goal: Win the e4-knight
hint: The bishop on c6 guards e4. Your knight can take it.
wrong: Bxe4 | The c6-bishop takes back. Deal with it first.
success: The trade was even. What came after it wasn't.
\`\`\`

## A different case: chase the guard away

You don't have to capture the defender. Making it leave is enough.

\`\`\`chess
mode: interactive
fen: 6k1/pp3ppp/1n6/3b4/P7/8/5PPP/3R2K1 w - - 0 1
line: a5 Nc4 Rxd5
goal: Win the bishop on d5
hint: Which piece protects d5, and what could bother it?
wrong: Rxd5 | The b6-knight takes the rook.
success: The pawn kicked the knight, and the bishop lost its only friend.
\`\`\`

\`\`\`quiz
question: You want to win a bishop that is protected by one knight. What do you look at first?
option: Whether you can capture, trade or chase the knight
option: Whether your king is castled
option: Whether you can add a second attacker next week
answer: 1
explain: With a single guard, dealing with the guard is the shortest way to the target.
\`\`\`
`,
          order: 6,
          difficulty: 3,
          estimatedMinutes: 15,
        },
        {
          slug: 'deflection-decoy',
          title: 'Deflection & Decoy',
          description: 'Lure an enemy piece to the wrong square — or away from the right one',
          content: `
# Deflection & Decoy

Sometimes a piece stands exactly where you don't want it. **Force it to move**, even if that costs something.

- **Deflection** pulls a piece *away* from its job.
- **Decoy** drags a piece *onto* a bad square.

## Watch: a deflection from a real game

\`\`\`chess
mode: animate
fen: 8/1R6/p1pk4/2q3bp/1QP5/P7/KP6/3r4 w - - 3 45
moves: Rd7+! {The black king guards the queen on c5. This check pulls it away.} Kxd7 {Any other king move also leaves the queen.} Qxc5 {A rook for a queen.}
caption: The queens were face to face, and the king was the only thing protecting Black's.
\`\`\`

## Try it: pull the queen off its job

You are Black. White's queen protects the rook on d2.

\`\`\`chess
mode: interactive
flip: true
fen: 8/5kp1/p3pb2/8/6Pp/1P4qP/P2R2Q1/7K b - - 3 34
line: Qe1+ Qg1 Qxd2
goal: Win the rook
hint: A check on the back rank forces the queen to block.
success: The queen had to protect the king, so it stopped protecting the rook.
\`\`\`

## Try it: a decoy

White's pawn on g7 can't queen, because the king takes it. Unless the king is somewhere else.

\`\`\`chess
mode: interactive
fen: 1rb3k1/q4rP1/4p2p/3p3p/3P1P2/2P5/2QK3P/3R2R1 w - - 1 30
line: Qh7+ Kxh7 g8=Q#
goal: Mate in two
hint: Where would the king have to stand for g8 to be mate? Offer it something there.
success: The biggest sacrifice there is, for one square. The king was dragged to h7 and the pawn did the rest.
\`\`\`

## How to find them

1. Pick the piece that **stops** your idea.
2. Look at your **checks and captures**. Does one of them force that piece to move?
3. Count at the end, not at the start. The first move usually loses material.

\`\`\`quiz
question: A rook guards its back rank. You sacrifice your queen to make it leave, then mate there. What was that?
option: A decoy, because the queen was lost
option: A deflection, because the rook was pulled away from its job
option: A pin
answer: 2
explain: Away from a job is a deflection. Onto a bad square is a decoy.
\`\`\`
`,
          order: 7,
          difficulty: 3,
          estimatedMinutes: 15,
        },
      ],
    },
    {
      slug: 'checkmate-patterns',
      title: 'Checkmate Patterns',
      description: 'Recognize and execute common checkmate patterns',
      level: 'beginner',
      order: 3,
      icon: 'Crown',
      lessons: [
        {
          slug: 'back-rank-mate',
          title: 'Back Rank Mate',
          description: 'Checkmate on the first or eighth rank',
          content: `# Back Rank Mate

The king behind a wall of pawns — looks safe, *isn't*. A rook or queen on the back rank delivers checkmate, and the pawns block every escape.

## See the trap snap shut

\`\`\`chess
mode: animate
fen: 6k1/5ppp/8/8/8/8/8/R5K1 w - - 0 1
moves: Ra8#
caption: One move — Ra8 — checkmate. The pawns on f7, g7, h7 block every flight square.
\`\`\`

## Your turn — find the mate

\`\`\`chess
mode: interactive
fen: 6k1/5ppp/8/8/8/8/5PPP/2Q3K1 w - - 0 1
solution: Qc8#
goal: Deliver back-rank mate
hint: The queen slides up the open c-file to the 8th rank. The pawns do the jailing.
success: Qc8# — checkmate. Same trap as the rook, now with the queen.
caption: Your move: mate the king on the back rank. The pawns on f7, g7 and h7 seal every escape.
\`\`\`

## Make "luft" before it's too late

A tiny pawn move — **h3** or **g3** — gives your king an escape hatch. Without it, you're one tempo from disaster.

\`\`\`chess
mode: animate
fen: 6k1/5pp1/7p/8/8/8/8/R5K1 w - - 0 1
moves: Ra8+ Kh7
caption: Now Ra8 is just check, not mate — the king escapes to h7 thanks to ...h6.
\`\`\`

## Try it: make luft

Black threatens mate with ...Rc1. Your rook is active, but too far away.

\`\`\`chess
mode: interactive
fen: 2r3k1/R4ppp/8/8/8/8/5PPP/6K1 w - - 0 1
solution: h3 g3 h4 g4
goal: Stop the mate for good
hint: Give the king a door with a small pawn move.
wrong: Ra1 | That stops the mate too, but the rook has to stay there forever. A pawn move solves it once and for all.
wrong: Ra8 | Black takes the rook.
success: One quiet move, and you never have to think about it again.
\`\`\`

**Always check your back rank.** It's the #1 way casual games end in disaster.

\`\`\`quiz
question: What's the simplest way to avoid a back-rank mate?
option: Make luft — a quiet pawn move like h3 gives the king an escape square
option: Push all three pawns in front of your king
option: Keep your king in the center
answer: 1
explain: A single quiet pawn move (h3 or g3) opens an escape hatch, so a check on the back rank is no longer mate.
\`\`\``,
          order: 1,
          difficulty: 2,
          estimatedMinutes: 12,
        },
        {
          slug: 'two-rook-mate',
          title: 'Two-Rook Checkmate',
          description: 'The "lawnmower" mate that drives the king off the board',
          content: `# Two-Rook Checkmate

The **ladder mate** (or "lawnmower") — two rooks marching the lonely king to the edge of the board.

## Watch them climb

\`\`\`chess
mode: animate
fen: 4k3/8/8/8/8/8/R7/1R5K w - - 0 1
moves: Ra7 Kd8 Rb8#
autoplay: true
caption: One rook seals the 7th rank. The other checks on the 8th — mate.
\`\`\`

## The recipe

1. **Trap the king on a rank** with one rook (cutting off retreat)
2. **Check with the other rook** one rank further, forcing the king back
3. **Climb the ladder** — alternate rooks, one rank at a time
4. Mate on the edge

## Your turn — climb the ladder

\`\`\`chess
mode: interactive
respond: true
target: mate
fen: 8/R7/8/3k4/8/8/1R6/7K w - - 0 1
caption: Your move: check with a rook to push the king back a rank, then alternate rooks to climb. The board runs the king — if it ever marches at a rook, slide that rook FAR down its rank so it can never be captured.
\`\`\`

That's the whole technique. It's the cleanest mate in chess — practice it once and you'll never lose a K+2R vs K endgame.

\`\`\`quiz
question: The enemy king walks up to one of your rooks and attacks it. What do you do?
option: Protect it with your king
option: Slide it along its rank to the far side of the board
option: Give it up
answer: 2
explain: The rook does the same job from the other side of the board, and the king needs many moves to get there.
\`\`\`
`,
          order: 2,
          difficulty: 2,
          estimatedMinutes: 12,
        },
        {
          slug: 'queen-king-mate',
          title: 'Queen and King Checkmate',
          description: 'Corner the lone king with your queen and king working together',
          content: `
# Queen and King Checkmate

King and queen against a bare king always wins, in ten moves or fewer. The only danger is **stalemate**.

## Watch: the whole method

The trick is easy to remember: put the queen **a knight's move away** from the king, and copy the king's moves. The box shrinks by itself.

\`\`\`chess
mode: animate
fen: 8/8/8/3k4/8/8/8/2Q1K3 w - - 0 1
moves: Qf4 {A knight's move from the king. It can't be taken, and it builds a box.} Ke6 Qg5 {The king went up and right, so the queen does too.} Kd7 Qf6 {Same again. The box is two ranks high now.} Ke8 Qg7 {The king is stuck on the last rank. The queen stops here.} Kd8 {From now on Black can only shuffle.} Kd2 {Bring the king. The queen can't mate alone.} Kc8 Kd3 Kd8 Kd4 Kc8 Kd5 Kd8 Kd6 {The kings face each other. Now it is mate wherever Black goes.} Kc8 Qc7# {Protected by the king.}
caption: Three steps: shrink the box, walk the king up, mate.
\`\`\`

**Stop copying when the king reaches a corner.** That is where stalemate happens.

## Try it: mate, not stalemate

\`\`\`chess
mode: interactive
fen: 7k/8/6K1/8/8/8/8/5Q2 w - - 0 1
solution: Qf8#
goal: Mate in one
hint: Your king guards g7 and h7. You only need a check.
wrong: Qf7 | Stalemate! Black has no legal move and is not in check. The game would be a draw.
success: Check, and no way out.
\`\`\`

## Try it: the same trap in another corner

\`\`\`chess
mode: interactive
fen: k7/8/1K6/8/8/8/8/2Q5 w - - 0 1
solution: Qc8#
goal: Mate in one
hint: Look for a check along the last rank.
wrong: Qc7 | Stalemate again. The king can't move, and nothing attacks it.
success: When the king is in the corner, give check or leave it a square.
\`\`\`

## Now do it yourself

\`\`\`chess
mode: interactive
respond: true
target: mate
fen: 8/8/8/4k3/8/8/8/3QK3 w - - 0 1
hint: Queen a knight's move away.
caption: The board runs with the king. Try to finish within ten moves, then press Reset and do it again from memory.
\`\`\`

\`\`\`quiz
question: The enemy king is trapped on the last rank and your queen holds it there. What now?
option: Give as many checks as you can
option: Bring your own king closer
option: Move the queen right next to the king
answer: 2
explain: The queen alone can't mate. Checks usually let the king out; walking your king up doesn't.
\`\`\`
`,
          order: 3,
          difficulty: 2,
          estimatedMinutes: 15,
        },
        {
          slug: 'smothered-mate',
          title: 'Smothered Mate',
          description: 'The knight delivers mate while the king is trapped by its own pieces',
          content: `
# Smothered Mate

A king shut in by its **own** pieces, mated by a knight. A knight's check can't be blocked, so if the king has no square, it is over.

## Try it: the final position

\`\`\`chess
mode: interactive
fen: 6rk/6pp/3N4/8/8/8/8/6K1 w - - 0 1
solution: Nf7#
goal: Mate in one
hint: Which square gives check to h8?
success: The rook and pawns that were meant to protect the king lock it in.
\`\`\`

## Watch: Philidor's Legacy

That final position rarely appears by itself. This is how you force it, with one of the most famous combinations in chess.

\`\`\`chess
mode: animate
fen: r4rk1/ppp3pp/8/6N1/8/8/Pq3PPP/3R1QK1 w - - 0 1
moves: Qc4+ {Check along the diagonal.} Kh8 Nf7+ {The knight joins in. Black's best is to give up the rook for it. Watch what happens if the king moves instead.} Kg8 Nh6+ {A double check, from the queen and the knight. The king must move.} Kh8 {On f8 it would be mated by Qf7.} Qg8+! {The point. The knight protects the queen, so the king can't take it.} Rxg8 {The rook has to, and now it blocks its own king.} Nf7# {Smothered.}
caption: Check, double check, queen sacrifice, mate.
\`\`\`

## Try it: you play it, as Black

The same idea from the other side of the board.

\`\`\`chess
mode: interactive
flip: true
fen: 3r2k1/pQ3ppp/8/2q5/6n1/8/PPP3PP/R4R1K b - - 0 1
line: Nf2+ Kg1 Nh3+ Kh1 Qg1+ Rxg1 Nf2#
goal: Mate in four
hint: Knight check, double check, then give up the queen.
success: You just played Philidor's Legacy. White should have given up the rook for your knight on f2. Look for it whenever a queen on the long diagonal and a knight aim at a castled king.
\`\`\`

\`\`\`quiz
question: Why does the queen have to be sacrificed on g8 (or g1)?
option: To win the rook
option: To make the rook take away the king's last free square
option: To give the knight more time
answer: 2
explain: Before the sacrifice the king could still go to g8. Once the rook stands there, the knight's check is mate.
\`\`\`
`,
          order: 4,
          difficulty: 3,
          estimatedMinutes: 12,
        },
        {
          slug: 'scholars-mate',
          title: "Scholar's Mate",
          description: 'The four-move mate beginners love — and how to stop it',
          content: `# Scholar's Mate

The most famous trap in chess — **four moves and you're dead**, all because f7 is defended only by the king.

## Watch it land

\`\`\`chess
mode: animate
fen: rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1
moves: e4 e5 Bc4 Nc6 Qh5 Nf6 Qxf7#
autoplay: true
caption: Queen and bishop both eye f7. ...Nf6?? defends nothing, and Qxf7 is mate.
\`\`\`

## Defend it three ways

\`\`\`chess
mode: animate
fen: r1bqkbnr/pppp1ppp/2n5/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR b KQkq - 3 3
moves: g6 {It blocks the queen's way to f7 and attacks the queen.} Qf3 {White threatens mate again.} Nf6 {A developing move that blocks it. Black is already better developed.} Ne2 Bg7
caption: Two threats, two answers, and both of them helped Black.
\`\`\`

You can also play **...Qe7** (guards f7) or **...Qf6** — both stop mate immediately.

## Your turn — defend as Black

\`\`\`chess
mode: interactive
flip: true
fen: r1bqkbnr/pppp1ppp/2n5/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR b KQkq - 3 3
solution: g6 Qe7 Qf6
goal: Stop Qxf7 mate
hint: Attack the queen or defend f7. There are three good answers — g6, Qe7, or Qf6.
success: That stops the mate. Best is g6 — it guards f7 AND chases the queen, leaving White behind in development.
caption: You're Black, and Qxf7# is threatened. Find a move that stops it.
\`\`\`

## The real lesson

Beginners hope for Scholar's Mate. Anyone who knows it shrugs it off and **harasses the queen** for the next ten moves, leaving the attacker behind in development.

Don't try to win by move four. Watch your **f2** and **f7** squares — they're the weakest in the opening.

\`\`\`quiz
question: Which pawn does Scholar's Mate attack?
option: e5
option: f7
option: h7
answer: 2
explain: At the start, only the king protects f7. For Black's attacks it is f2.
\`\`\`
`,
          order: 5,
          difficulty: 1,
          estimatedMinutes: 12,
        },
        {
          slug: 'arabian-mate',
          title: 'Arabian Mate',
          description: 'A knight and rook combine to trap the king in the corner',
          content: `# Arabian Mate

One of the **oldest** patterns in chess — a knight and rook combining like clockwork against a cornered king.

## The cage closes

\`\`\`chess
mode: animate
fen: 7k/R7/5N2/8/8/8/8/K7 w - - 0 1
moves: Rh7#
caption: Rh7 — mate. The knight on f6 guards g8 (no escape) AND defends the rook on h7 (no capture).
\`\`\`

## The geometry, once and forever

- King in the corner (h8)
- Knight on **f6** — covers g8 + defends the rook
- Rook on **h7** — checks along the h-file + covers g7

That's the Arabian. Once you know the shape, you'll spot mate-in-one chances in dozens of endgames.

## Your turn — finish the Arabian

\`\`\`chess
mode: interactive
fen: 7k/1R6/5N2/8/8/8/8/K7 w - - 0 1
solution: Rh7#
goal: Finish the Arabian mate
hint: The knight on f6 covers g8 and defends h7. Bring the rook to the h-file.
success: Rh7# — check down the h-file, the knight guards the rook, and g8 is covered. The Arabian mate.
caption: Your move: the knight on f6 already covers g8 and defends h7. Deliver the mate in one.
\`\`\`

## A different case: get the knight there first

In a game, the knight usually isn't on f6 yet. Bring it with check.

\`\`\`chess
mode: interactive
fen: 5bk1/2R4p/6p1/8/4NP1P/3bP1K1/r7/8 w - - 3 46
line: Nf6+ Kh8 Rxh7#
goal: Mate in two
hint: Which knight check sends the king into the corner?
success: From a real game. The knight guards g8 and h7, and the rook does the rest.
\`\`\`

\`\`\`quiz
question: What two jobs does the knight on f6 do?
option: It gives check and takes a pawn
option: It guards g8 and protects the rook on h7
option: It blocks the f-file
answer: 2
explain: Without the first job the king runs to g8. Without the second it takes the rook.
\`\`\`
`,
          order: 6,
          difficulty: 3,
          estimatedMinutes: 12,
        },
      ],
    },

    {
      slug: 'special-moves',
      title: 'Rules & Special Moves',
      description: 'Castling, en passant, promotion, and how games are drawn',
      level: 'beginner',
      order: 4,
      icon: 'Sparkles',
      lessons: [
        {
          slug: 'castling',
          title: 'Castling',
          description: 'The only move where the king and a rook move together',
          content: `# Castling

The **only move where two pieces move at once** — and the fastest way to make your king safe.

## Castle kingside

\`\`\`chess
mode: animate
fen: rnbqk2r/ppp2ppp/3p1n2/2b1p3/2B1P3/3P1N2/PPP2PPP/RNBQK2R w KQkq - 0 6
moves: O-O O-O
autoplay: true
caption: Two short moves — O-O for both sides. King in the corner, rook on f1/f8, opening done.
\`\`\`

## Try it yourself

\`\`\`chess
mode: interactive
fen: rnbqk2r/ppp2ppp/3p1n2/2b1p3/2B1P3/3P1N2/PPP2PPP/RNBQ1RK1 b kq - 1 6
solution: O-O e8g8
goal: Castle kingside
hint: Drag the king two squares toward the h-rook — the rook jumps over automatically.
success: O-O — king safe in the corner, rook active on f8. Opening done.
caption: Your move: castle kingside (O-O) by dragging the king two squares to the right — the rook jumps over automatically.
\`\`\`

## The five rules of castling

1. King hasn't moved ✓
2. That rook hasn't moved ✓
3. Squares between are empty ✓
4. King isn't in check right now ✓
5. King doesn't pass through (or land on) an attacked square ✓

## Try it: one side is not allowed

Black's bishop on a6 attacks f1, a square your king would have to cross.

\`\`\`chess
mode: interactive
fen: 4k3/ppp2ppp/b7/8/8/2P5/PP3PPP/R3K2R w KQ - 0 1
solution: O-O-O e1c1
goal: Castle on the side where it is legal
hint: Rule 5. Which squares does each kind of castling cross?
success: The bishop stops you on the kingside, but d1 and c1 are free.
\`\`\`

## Now try queenside

\`\`\`chess
mode: interactive
fen: r3k2r/pppq1ppp/2npbn2/4p3/4P3/2NPBN2/PPPQ1PPP/R3K2R w KQkq - 0 1
solution: O-O-O e1c1
goal: Castle queenside
hint: Drag the king two squares to the LEFT, toward the a-rook.
success: O-O-O — queenside castled. The king still moved two squares; the a-rook travelled farther and swings into the center.
caption: Your move: castle queenside (O-O-O) by dragging the king two squares to the LEFT, toward the a-rook. Notice the king still moves exactly two squares — the rook travels farther.
\`\`\`

## Kingside vs queenside

| O-O (kingside) | O-O-O (queenside) |
|---|---|
| Fast, simple, safer | Brings a-rook into action |
| King moves two squares, rook two | King moves two squares, rook three |
| Most common | Sharp, attacking |

**When in doubt, castle.** A king in the center is a king in trouble.

\`\`\`quiz
question: Which of these makes castling illegal right now?
option: Your king is currently in check
option: Your opponent has already castled
option: You have fewer than two pawns
answer: 1
explain: You can't castle out of check (nor through or onto an attacked square, nor if the king or that rook has already moved).
\`\`\``,
          order: 1,
          difficulty: 1,
          estimatedMinutes: 10,
        },
        {
          slug: 'en-passant',
          title: 'En Passant',
          description: 'The special pawn capture that surprises every beginner',
          content: `# En Passant

The weirdest, most misunderstood rule in chess. **Read it once, then try it.**

## See it happen

\`\`\`chess
mode: animate
fen: 4k3/8/8/3pP3/8/8/8/4K3 w - d6 0 1
moves: exd6
caption: Black just played ...d7-d5, skipping past your e5-pawn. You capture "in passing" — exd6 — landing on d6, removing the d5-pawn.
\`\`\`

Yes, your pawn lands on an **empty** square (d6) and removes a pawn from a **different** square (d5). That's the magic.

## Your turn — capture en passant

\`\`\`chess
mode: interactive
fen: 4k3/8/8/3pP3/8/8/8/4K3 w - d6 0 1
solution: exd6 e5d6
goal: Capture en passant
hint: Your e5-pawn captures diagonally onto the empty d6 square.
success: exd6 — en passant! Your pawn lands on d6 and the d5-pawn vanishes.
caption: Your move: Black's pawn just leaped from d7 to d5, right past your e5-pawn. Grab it "in passing" — play exd6, landing on the empty d6 square and removing the d5-pawn.
\`\`\`

## A different case: too late, or never?

White's pawn is on e5. One of Black's pawns has just moved two squares. The other has been there for a while.

\`\`\`chess
mode: interactive
fen: 4k3/8/8/3pPp2/8/8/8/4K3 w - f6 0 1
solution: exf6 e5f6
goal: Black has just played ...f7-f5. Take the right pawn
hint: Only the pawn that moved last can be taken this way.
success: The d5-pawn has been safe since your last move. The chance lasts one move only.
\`\`\`

## The three rules to remember

1. The enemy pawn must move **two squares** (not one)
2. It must land **right beside** your pawn
3. You must capture **immediately** — on your very next move, or the chance is gone forever

## Why this rule exists

Without it, pawns could sneak past each other using their two-square jump. En passant restores fairness: your pawn still gets to attack as if the enemy had moved one square.

\`\`\`quiz
question: Black's pawn moves from d6 to d5 and lands beside your pawn on e5. Can you take it en passant?
option: Yes
option: No, it moved only one square
option: Only if it is check
answer: 2
explain: En passant works only against a pawn that has just moved two squares.
\`\`\`
`,
          order: 2,
          difficulty: 2,
          estimatedMinutes: 10,
        },
        {
          slug: 'pawn-promotion',
          title: 'Pawn Promotion',
          description: 'Turn a humble pawn into a queen — or something cleverer',
          content: `# Pawn Promotion

A pawn that reaches the end of the board **transforms** — into a queen, rook, bishop, or knight. (Never a king. Never a pawn.)

## Watch the transformation

\`\`\`chess
mode: animate
fen: 4k3/P7/8/8/8/8/8/4K3 w - - 0 1
moves: a8=Q
caption: One push, one new queen. A pawn became your most powerful piece.
\`\`\`

## Do it yourself

\`\`\`chess
mode: interactive
fen: 8/4P3/k7/8/8/8/8/4K3 w - - 0 1
solution: e8=Q e7e8q
goal: Promote to a queen
hint: Push the pawn to the last rank — it transforms the instant it lands.
success: e8=Q — a humble pawn becomes a queen, your most powerful piece.
caption: Your move: push the e-pawn to e8 — it becomes a queen the instant it lands. (You may promote even if you already have a queen.)
\`\`\`

## Underpromotion — choosing NOT a queen

Sometimes the queen is wrong. **Underpromote to a knight** when only a knight can give a key check or fork. **Underpromote to a rook** when promoting to a queen would stalemate the enemy king.

\`\`\`chess
mode: interactive
choose: true
fen: 8/1q1P1k2/8/8/8/8/8/4K3 w - - 0 1
line: d8=N+ Kf6 Nxb7
goal: Win the queen
hint: Which piece on d8 would give check to f7 and attack b7 too?
wrong: d8=Q | A new queen, but no check. Black's queen is still there, and it is Black's move.
success: A knight fork from a brand-new knight.
\`\`\`

## Try it: don't throw it away

\`\`\`chess
mode: interactive
choose: true
fen: 8/5P1k/5K2/8/8/8/8/8 w - - 0 1
solution: f8=R
goal: Promote, and still be winning
hint: After f8=Q, does Black have a legal move?
wrong: f8=Q | Stalemate! The queen takes away every square, without giving check.
success: The rook leaves the king one square, and that is enough to win.
\`\`\`

## The pawn that *will* promote = the pawn that decides

A **passed pawn** (no enemy pawn can stop it) is worth a fortune in the endgame. Every move you make in a pawn endgame should ask: *whose pawn promotes first?*

\`\`\`quiz
question: When do you promote to something other than a queen?
option: When you already have a queen
option: When a knight check wins something, or a queen would be stalemate
option: Never
answer: 2
explain: You may have as many queens as you like. Choose another piece only when it does something a queen can't.
\`\`\`
`,
          order: 3,
          difficulty: 1,
          estimatedMinutes: 10,
        },
        {
          slug: 'draws-and-stalemate',
          title: 'Draws & Stalemate',
          description: 'The five ways a chess game can end in a draw',
          content: `# Draws & Stalemate

Not every game ends in mate. **Five ways** a game can end in a draw — and one of them will sabotage a winning position if you're not careful.

## The killer: stalemate

\`\`\`chess
mode: animate
fen: 7k/8/6K1/8/8/8/8/5Q2 w - - 0 1
moves: Qf7??
caption: Disaster! After Qf7?? Black has no legal move and is NOT in check. Stalemate. Draw.
\`\`\`

**Stalemate** = player to move has no legal moves AND is not in check. The game is an instant draw. It's the most heartbreaking way to throw away a won game.

## Try it: win without stalemate

\`\`\`chess
mode: interactive
fen: k7/8/1K6/8/8/8/8/2Q5 w - - 0 1
solution: Qc8#
goal: Mate in one
hint: Give check. A quiet move next to the king is dangerous here.
wrong: Qc7 | Stalemate. Black can't move and isn't in check, so the game is a draw.
success: When the enemy king is alone, look twice before every quiet move.
\`\`\`

## Try it: save yourself with stalemate

Now you are losing. Black threatens mate on g2. But your king has no legal move.

\`\`\`chess
mode: interactive
fen: Q7/6pk/7p/8/8/6qp/8/7K w - - 0 1
solution: Qg8+
goal: Save the game
hint: If your queen were gone, it would be stalemate. How do you make Black take it?
success: If the king takes the queen, you have no legal move and no check: a draw. And there is no better way out for Black.
\`\`\`

## The other four draws

| Rule | When |
|---|---|
| Threefold repetition | Same position appears 3 times |
| Fifty-move rule | 50 moves by each side without capture or pawn move |
| Insufficient material | K vs K, K+B vs K, K+N vs K — no one can mate |
| Agreement | Both players say "draw?" "draw." |

## Survival tip

**Losing? Hunt for stalemate.** Trap your king in a corner so the opponent runs out of safe checks. Many "lost" games are saved this way.

\`\`\`quiz
question: A player has no legal move and is not in check. What is the result?
option: That player loses
option: A draw by stalemate
option: That player skips a turn
answer: 2
explain: No check means no checkmate. With no legal move, the game ends in a draw at once.
\`\`\`
`,
          order: 4,
          difficulty: 2,
          estimatedMinutes: 12,
        },
      ],
    },
    {
      slug: 'chess-notation',
      title: 'Reading Chess Notation',
      description: 'Learn to read and write moves in algebraic notation',
      level: 'beginner',
      order: 5,
      icon: 'PenLine',
      lessons: [
        {
          slug: 'algebraic-notation',
          title: 'Algebraic Notation',
          description: 'The universal language for recording chess moves',
          content: `# Algebraic Notation

The universal language of chess. Once you know it, you can read **any** book, watch **any** stream, and review **any** game.

## Every square has a name

\`\`\`chess
mode: interactive
fen: 4k3/8/8/8/3N4/8/8/4K3 w - - 0 1
caption: Files (columns) run a–h left to right; ranks (rows) run 1–8 bottom to top. The knight sits on d4 — file d, rank 4. Drag any piece and watch its destination squares light up; every one has a name like that.
\`\`\`

## Your move — write a move

\`\`\`chess
mode: interactive
fen: 4k3/8/8/8/8/5N2/8/4K3 w - - 0 1
solution: Ne5
goal: Play Ne5
hint: The knight is on f3; e5 is one L-shape away.
success: That's Ne5 — the piece letter (N) plus the destination square.
caption: Your move: drag the knight to e5. You just played "Ne5" — the piece letter (N for knight) followed by the destination square.
\`\`\`

## Your move — record a capture

\`\`\`chess
mode: interactive
fen: 4k3/8/8/8/3p4/5N2/8/4K3 w - - 0 1
solution: Nxd4
goal: Capture the pawn with the knight
hint: The knight goes from f3 to d4 — and x marks a capture.
success: Nxd4 — the x tells everyone the knight made a capture.
caption: Your move: capture the pawn by dragging the knight onto d4. That move is written "Nxd4" — the x means "captures".
\`\`\`

## Your move — castle, and name it

\`\`\`chess
mode: interactive
fen: 4k3/8/8/8/8/8/8/4K2R w K - 0 1
solution: O-O e1g1
goal: Castle kingside
hint: Slide the king two squares toward the rook.
success: O-O — that's kingside castling, the one move where king and rook move together.
caption: Your move: castle kingside by dragging the king two squares to the right. In notation that's "O-O" (queenside would be "O-O-O").
\`\`\`

## The piece letters

| Piece | Letter |
|---|---|
| King | K |
| Queen | Q |
| Rook | R |
| Bishop | B |
| Knight | N |
| Pawn | *(none — just the square, e.g. "e4")* |

## The rest of the symbols

- **Capture:** Bxe5 — the bishop takes on e5
- **Check:** + as in Nf6+, and **mate:** # as in Qxf7#
- **Castle:** O-O (short) or O-O-O (long)
- **Promote:** e8=Q — a pawn becomes a queen
- **Annotations:** ! good, ? bad, !! brilliant, ?? blunder

## Read a real game

\`\`\`chess
mode: animate
moves: e4 e5 Nf3 Nc6 Bb5 a6 Bxc6 dxc6
autoplay: true
caption: 1.e4 e5 2.Nf3 Nc6 3.Bb5 a6 4.Bxc6 dxc6 — the Ruy Lopez Exchange. Watch Bxc6 (bishop captures) and dxc6 (the d-pawn recaptures). You just read a real game!
\`\`\`

Now you can read the moves above any board. Welcome to the club.

\`\`\`quiz
question: What does "Nxe5" mean?
option: A knight captures whatever is on e5
option: A pawn advances to e5
option: The king moves to e5
answer: 1
explain: N is the knight, x means captures, and e5 is the destination — so a knight takes the piece on e5.
\`\`\``,
          order: 1,
          difficulty: 1,
          estimatedMinutes: 10,
        },
      ],
    },

    // === INTERMEDIATE MODULES ===
    {
      slug: 'opening-principles',
      title: 'Opening Principles',
      description: 'Fundamental concepts for the opening phase',
      level: 'intermediate',
      order: 1,
      icon: 'Lightbulb',
      lessons: [
        {
          slug: 'center-control',
          title: 'Control the Center',
          description: 'Why the center is crucial and how to control it',
          content: `# Control the Center

The four squares **d4, d5, e4, e5** are the most important real estate on the board. Whoever owns them dominates the game.

## Why the center?

\`\`\`chess
mode: interactive
fen: 4k3/8/8/8/4N3/8/8/4K3 w - - 0 1
caption: Click the e4-knight — it reaches 8 squares. Now imagine it in the corner: only 2. The center multiplies every piece's power. Drag it around and see for yourself.
\`\`\`

## Your move — take the center

\`\`\`chess
mode: interactive
fen: rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1
solution: e4 d4
goal: Claim the center with a pawn
hint: Push one of your central pawns two squares to stake a claim.
success: e4 (or d4) — a pawn planted in the center. That's how the fight begins.
caption: Your move: stake your flag in the middle — push a pawn to e4 (or d4).
\`\`\`

## Classical: occupy it with pawns

\`\`\`chess
mode: animate
fen: rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1
moves: d4 d5 c4 {White attacks Black's centre pawn from the side.} e6 {Black supports it.} Nc3 Nf6 {Every move so far touches d5 or e4.}
caption: The Queen's Gambit Declined. Two pawns in the centre, and everything else is about them.
\`\`\`

## Hypermodern: attack it from afar

\`\`\`chess
mode: animate
fen: rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1
moves: Nf3 Nf6 g3 g6 Bg2 Bg7
autoplay: true
caption: Don't occupy — control. The fianchettoed bishops on g2/g7 rake the center from the wings.
\`\`\`

## In one sentence

**Fight for the center every move.** Either by putting a pawn there or by attacking it with a piece. Players who control d4/d5/e4/e5 win games.

\`\`\`quiz
question: Which move does the most for the centre?
option: 1.a4
option: 1.e4
option: 1.h3
answer: 2
explain: It occupies one centre square, controls another, and opens lines for the bishop and queen.
\`\`\`
`,
          order: 1,
          difficulty: 2,
          estimatedMinutes: 15,
        },
        {
          slug: 'develop-pieces',
          title: 'Develop Your Pieces',
          description: 'Get your knights and bishops into the game quickly',
          content: `# Develop Your Pieces

The opening race has one rule: **get your pieces off the back rank before your opponent does.**

## A textbook opening

\`\`\`chess
mode: animate
fen: rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1
moves: e4 e5 Nf3 Nc6 Bc4 Bc5 O-O Nf6
autoplay: true
caption: Knight, knight, bishop, bishop, castle. Eight moves, total development.
\`\`\`

## The four golden rules

1. **Knights before bishops** — knights have fewer good squares; commit them first
2. **One move per piece** in the opening (unless you have a reason)
3. **Don't bring the queen out early** — see the next lesson
4. **Castle by move 10** — usually by move 7

## Your move — develop a knight

\`\`\`chess
mode: interactive
fen: rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2
solution: Nf3
goal: Develop a knight (knights before bishops)
hint: Your kingside knight jumps to f3, hitting the e5-pawn.
success: Nf3 — a knight developed toward the center, attacking e5. Textbook.
caption: Your move: obey rule #1 — knights before bishops. Develop your kingside knight to f3, attacking the e5-pawn.
\`\`\`

## Spot the bad opening

\`\`\`chess
mode: animate
fen: rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1
moves: e4 e5 Bc4 Bc5 Nf3 Nc6 Bxf7+? {A sacrifice with nothing behind it.} Kxf7 Ng5+? {One more check.} Qxg5 {The queen on d8 was watching g5. White has lost two pieces for a pawn.}
caption: White attacked with two pieces and lost both. Develop first.
\`\`\`

## Tempo is everything

Every move you spend NOT developing is a move your opponent uses to get ahead. **Count your tempi**: how many pieces have I developed vs. my opponent? If you're behind by two, you're losing.

\`\`\`quiz
question: You have developed one knight. Which move is usually best now?
option: Move the same knight again
option: Develop another piece
option: Bring out the queen
answer: 2
explain: Each move that brings out a new piece adds something. Moving the same piece twice doesn't.
\`\`\`
`,
          order: 2,
          difficulty: 2,
          estimatedMinutes: 15,
        },
        {
          slug: 'king-safety',
          title: 'King Safety and Castling',
          description: 'Tuck your king away before launching into the middlegame',
          content: `
# King Safety and Castling

In the opening the centre opens up, and a king standing there gets hit. **Castle early**, and keep the pawns in front of the king at home.

## Watch: mate in the centre

\`\`\`chess
mode: animate
moves: e4 c6 d4 d5 Nc3 dxe4 Nxe4 Nd7 Qe2 {A strange-looking move, with one idea.} Ngf6?? {A natural move, and it loses at once.} Nd6# {The queen pins the e7-pawn, so it can't take the knight. The king is shut in by its own pieces.}
caption: Six moves. The black king never left its square.
\`\`\`

## Try it: castle

\`\`\`chess
mode: interactive
fen: r1bqk1nr/pppp1ppp/2n5/2b1p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4
solution: O-O e1g1
goal: Put the king in safety
hint: Move the king two squares towards the h-rook.
success: One move, and two pieces are better: the king is hidden and the rook is in the game.
\`\`\`

## Watch: the shield matters

The pawns on f2, g2 and h2 protect a castled king. The fastest checkmate in chess shows what happens without them.

\`\`\`chess
mode: animate
flip: true
moves: f3? {Opens the diagonal to the king.} e5 g4?? {Opens it all the way.} Qh4# {Two moves by White, both with the king's shield.}
caption: Fool's Mate. Don't move these pawns without a good reason.
\`\`\`

## A different case: when the shield has to move

Sometimes your opponent has a rook on an open file and your king has no way out. Then one small move, like **h3**, gives it air. That is a good reason. See [Back Rank Mate](/lessons/checkmate-patterns/back-rank-mate).

## Which side?

| Kingside, O-O | Queenside, O-O-O |
|---|---|
| Quicker: two pieces to clear | Slower: three pieces to clear |
| The king is close to all its pawns | The a-pawn is left unprotected |
| Your usual choice | Good for attacking, with the rook on d1 |

\`\`\`quiz
question: The centre is about to open and you haven't castled. What comes first?
option: Winning a pawn on the edge
option: Castling
option: Moving the h-pawn to attack
answer: 2
explain: An open centre is when an uncastled king gets into trouble. Castle first, then look for pawns.
\`\`\`
`,
          order: 3,
          difficulty: 2,
          estimatedMinutes: 15,
        },
        {
          slug: 'queen-too-early',
          title: "Don't Bring the Queen Out Too Early",
          description: 'Why an early queen sortie hands your opponent free development',
          content: `# Don't Bring the Queen Out Too Early

The queen is your strongest piece — and your most valuable target. Move it before your other pieces and you'll **lose move after move** running away from it.

## Watch the disaster unfold

\`\`\`chess
mode: animate
fen: rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1
moves: e4 e5 Qh5 Nc6 Bc4 g6 Qf3 Nf6
autoplay: true
caption: White moved the queen twice. Black brought out two knights and is ready to develop the bishops.
\`\`\`

## The math of tempo

After four moves, White has a queen that will be chased again and one bishop. Black has two knights in the centre. White isn't lost, but Black has had the easier game for free.

## Your move — punish the early queen

\`\`\`chess
mode: interactive
flip: true
fen: rnbqkbnr/pppp1ppp/8/4p2Q/4P3/8/PPPP1PPP/RNB1KBNR b KQkq - 1 2
solution: Nc6
goal: Develop a piece that also defends e5
hint: Bring out a knight that guards the attacked e5-pawn — don't chase with a pawn.
success: Nc6 — you develop AND defend e5. Now you'll gain time chasing that early queen.
caption: You're Black. White just played 2.Qh5?! — don't panic, develop a piece that defends e5.
\`\`\`

## The right way

\`\`\`chess
mode: animate
fen: rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1
moves: e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d4 exd4 cxd4 Bb4+
autoplay: true
caption: White develops everything first. The queen stays home until there's a safe, active square for it.
\`\`\`

## The principle, simply

**Knights → Bishops → Castle → Queen.** Wait your turn, queen.

(There are exceptions — the Scandinavian's ...Qxd5 is famous — but as a beginner, follow the rule.)

\`\`\`quiz
question: White's queen attacks your e5-pawn on move two. What is the best kind of answer?
option: A move that protects the pawn and develops a piece
option: A pawn move on the edge
option: Your own queen move
answer: 1
explain: 2...Nc6 does both at once. Moves with two purposes win openings.
\`\`\`
`,
          order: 4,
          difficulty: 2,
          estimatedMinutes: 12,
        },
        {
          slug: 'opening-traps',
          title: 'Common Opening Traps',
          description: 'Recognize the quick tricks that catch unprepared players',
          content: `
# Common Opening Traps

A trap is a move that looks like a mistake or a gift. Learn the famous ones to avoid them, and to be ready when your opponent falls in.

## Watch: the Fried Liver

\`\`\`chess
mode: animate
moves: e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 {Two pieces look at f7, and only the king guards it.} d5 exd5 Nxd5?! {Natural, but risky. 5...Na5, attacking the bishop, is the better move.} Nxf7! {White gives a knight to pull the king out.} Kxf7 Qf3+ {Check, and the knight on d5 is attacked again.} Ke6 {The king has to protect its knight, in the middle of the board.} Nc3 {A third attacker on d5.}
caption: Black has an extra piece and a very unhappy king.
\`\`\`

## Try it: start the attack

\`\`\`chess
mode: interactive
fen: r1bqkb1r/ppp2ppp/2n5/3np1N1/2B5/8/PPPP1PPP/RNBQK2R w KQkq - 0 6
line: Nxf7 Kxf7 Qf3+ Ke6 Nc3
goal: Play the Fried Liver
hint: Sacrifice on f7, then bring the queen with check, then add an attacker.
wrong: Qf3 | A good square, but the order matters. First pull the king out.
success: Three pieces attack d5, and the king can't leave it. Very few players survive this over the board.
\`\`\`

## Watch: the Englund Gambit trap

This one catches White. Every move looks sensible.

\`\`\`chess
mode: animate
flip: true
moves: d4 e5 dxe5 Nc6 Nf3 Qe7 Bf4 {White protects the extra pawn.} Qb4+ {Check, and the queen attacks the bishop too.} Bd2 Qxb2 {Now the rook on a1 is attacked.} Bc3?? {It seems to protect the rook and attack the queen. White should have played Nc3.} Bb4! {The bishop on c3 is pinned to the king.} Qd2 Bxc3 Qxc3 Qc1# {Mate on move eight.}
caption: Black played for one trick, and Bc3 walked into it.
\`\`\`

## Try it: finish the trap

\`\`\`chess
mode: interactive
flip: true
fen: r1b1kbnr/pppp1ppp/2n5/4P3/8/2B2N2/PqP1PPPP/RN1QKB1R b KQkq - 1 7
line: Bb4 Qd2 Bxc3 Qxc3 Qc1#
goal: You are Black. Win by force
hint: Pin the piece that attacks your queen.
success: The pin, the trade, and mate on the first rank.
\`\`\`

## How to stay out of traps

1. If something is free, ask **why**.
2. Watch **f7** (or f2) and the diagonal to your king.
3. Develop your pieces. Most traps catch a king in the centre or a queen that went hunting for pawns.

**Don't play for a trap that leaves you worse if it fails.** The Englund Gambit is exactly that: against good moves, Black is just a pawn down.

\`\`\`quiz
question: Your opponent leaves a pawn undefended in the opening. What do you do first?
option: Take it at once
option: Look for what they threaten if you take it
option: Ignore it
answer: 2
explain: Sometimes it really is free. Ten seconds of looking tells you which kind it is.
\`\`\`
`,
          order: 5,
          difficulty: 3,
          estimatedMinutes: 15,
        },
      ],
    },
    {
      slug: 'endgame-basics',
      title: 'Endgame Basics',
      description: 'Essential endgame techniques',
      level: 'intermediate',
      order: 2,
      icon: 'Castle',
      lessons: [
        {
          slug: 'king-pawn-endgame',
          title: 'King and Pawn vs King',
          description: 'Win or draw with just a pawn advantage',
          content: `
# King and Pawn vs King

One extra pawn at the end of the game is either a win or a draw, and often a single move decides which. Two ideas are enough to know.

## Idea one: king first, pawn second

\`\`\`chess
mode: animate
fen: 4k3/8/8/8/8/4K3/4P3/8 w - - 0 1
moves: Ke4! {The king goes in front of the pawn. The pawn waits.} Ke7 Ke5 {The kings face each other and Black has to move. This is called having the opposition.} Kd7 {Black gives way on one side...} Kf6 {...so White goes past on the other.} Ke8 Ke6 {Face to face again.} Kd8 Kf7 {Now White controls the pawn's whole path.} Kd7 e4 {Only now does the pawn move.} Kd6 Kf6 {First make the next step safe.} Kd7 e5 Ke8 Ke6 {Opposition once more.} Kf8 Kd7 Kf7 e6+ Kf8 e7+ Kf7 e8=Q+
caption: The king clears the road, then the pawn drives through.
\`\`\`

## Try it: the first move decides

\`\`\`chess
mode: interactive
fen: 8/4k3/8/8/8/3K4/4P3/8 w - - 0 1
solution: Ke4 Kd4
goal: Choose the move that wins
hint: What should lead, the king or the pawn?
wrong: e4 | Pawn first throws the win away: Black's king gets in front and stays there.
success: Two ranks ahead of the pawn, your king can't be pushed back.
\`\`\`

## Play it out

\`\`\`chess
mode: interactive
respond: true
target: promote
fen: 4k3/8/8/8/8/4K3/4P3/8 w - - 0 1
hint: King in front. When the kings face each other, make sure it is Black's turn. A spare pawn move can arrange that.
caption: The board defends. If it ends in a draw, press Reset and find out where your king fell behind.
\`\`\`

## Idea two: the square of the pawn

Can the king catch a running pawn? Draw a square from the pawn to the last rank. If the king can step **into** the square, it catches the pawn.

\`\`\`chess
mode: interactive
respond: true
target: promote
fen: 8/8/8/8/P4k2/8/8/4K3 w - - 0 1
caption: The square runs from a4 to a8 to e8 to e4. Black's king stands outside it and it is your move, so just run. No help needed from your king.
\`\`\`

## A different case: you are defending

Now you have the bare king, as Black. White's king is in front of its pawn, but it is your move.

\`\`\`chess
mode: interactive
flip: true
fen: 8/3k4/8/4K3/4P3/8/8/8 b - - 0 1
solution: Ke7
goal: Find the only move that draws
hint: Face the white king directly, with one square between you.
wrong: Kc6 | White plays Ke6 and gets past you.
success: You took the opposition. Now White's king has to give way.
\`\`\`

And later, when the pawn has come close, **go straight back**, never sideways.

\`\`\`chess
mode: interactive
flip: true
fen: 8/4k3/4P3/4K3/8/8/8/8 b - - 0 1
solution: Ke8
goal: Find the only move that draws
hint: Wherever White's king comes, you want to be able to face it.
wrong: Kd8 | White answers Kd6, facing you, and the pawn goes through.
wrong: Kf8 | White answers Kf6, facing you, and the pawn goes through.
success: On Kd6 you play Kd8, on Kf6 you play Kf8. You always face the king.
\`\`\`

## Hold the draw yourself

\`\`\`chess
mode: interactive
respond: true
flip: true
target: hold 12
fen: 4k3/8/8/4K3/4P3/8/8/8 b - - 0 1
hint: Start with Ke7. Later, go straight back to e8.
caption: Stay in front of the pawn. When you have to step back, step straight back.
\`\`\`

\`\`\`quiz
question: Your king stands next to your pawn, not in front of it, and the enemy king blocks the way. Rushing the pawn forward usually leads to:
option: A win
option: A draw
option: Losing the pawn at once
answer: 2
explain: Without the king in front, the pawn ends up blocked on the seventh rank and the game ends in stalemate or a lost pawn.
\`\`\`
`,
          order: 1,
          difficulty: 3,
          estimatedMinutes: 20,
        },
        {
          slug: 'rook-endgames',
          title: 'Rook Endgames',
          description: 'The most common endgame — learn the key drawing and winning ideas',
          content: `
# Rook Endgames

Rook endings come up more often than any others. Three habits win or save most of them: rooks **behind** passed pawns, an **active** rook, and a **cut-off** king.

## Rule one: behind the passed pawn

\`\`\`chess
mode: interactive
fen: 6k1/5pp1/7p/P7/8/8/1r3PPP/2R3K1 w - - 0 1
solution: Ra1
goal: Put your rook where it helps the a-pawn most
hint: Behind the pawn, the rook gets stronger with every step the pawn takes.
success: From a1 the rook supports the pawn all the way. In front of it, the rook would have to get out of the way.
\`\`\`

It is the same against an enemy pawn: from behind, your rook attacks it wherever it goes.

## Rule two: keep the rook active

Compare the two rooks. One guards a pawn. The other attacks.

\`\`\`chess
mode: interactive
fen: r5k1/p4p1p/1p4p1/8/8/2R5/PP4PP/6K1 w - - 0 1
solution: Rc7
goal: Put your rook on its best rank
hint: On the seventh rank it attacks pawns from the side.
success: Your rook hits a7 and f7, and Black's rook is stuck guarding.
\`\`\`

## Rule three: cut off the king

A rook makes a wall that a king can't cross. White's own king is far away here, but look what one move does.

\`\`\`chess
mode: interactive
fen: 6K1/8/2k5/1p6/8/8/8/7R w - - 0 1
solution: Rh5
goal: Stop the king from supporting its pawn
hint: Which rank must the black king not reach?
success: The king can't pass the fifth rank. If the pawn runs alone, the rook catches it. If it waits, your king comes back.
\`\`\`

## Next: the two positions to know

- [The Lucena position](/lessons/advanced-endgames/lucena-position): how to **win** with a rook and pawn against a rook.
- [The Philidor position](/lessons/advanced-endgames/philidor-position): how to **draw** against them.

\`\`\`quiz
question: Your opponent has a dangerous passed a-pawn. Where does your rook usually belong?
option: In front of it, on a8
option: Behind it, on the a-file
option: Next to your king
answer: 2
explain: From behind, the rook keeps its freedom and attacks the pawn on every square. In front, it becomes a guard with no other job.
\`\`\`
`,
          order: 2,
          difficulty: 4,
          estimatedMinutes: 25,
        },
        {
          slug: 'the-opposition',
          title: 'The Opposition',
          description: 'The king battle that decides countless pawn endgames',
          content: `
# The Opposition

Two kings can't stand next to each other. So when they face each other with one square between them, **the one who has to move must give way**.

The player who does **not** have to move *has the opposition*.

## See it

\`\`\`chess
mode: interactive
fen: 4k3/8/4K3/8/8/8/8/8 b - - 0 1
caption: Black has to move, so White has the opposition. Try Black's moves: every one lets White's king go forward.
\`\`\`

## Watch: it opens the road

\`\`\`chess
mode: animate
fen: 8/3k4/8/3K4/3P4/8/8/8 b - - 0 1
moves: Ke7 {Black has to move and steps aside.} Kc6 {White goes past on the other side.} Kd8 Kd6 {Opposition again.} Kc8 Ke7 {Now the king guards the whole d-file.} Kc7 d5 Kb6 d6 Kb7 d7 {Nothing can stop it.}
caption: Facing, side-stepping, facing again. The king gains a rank each time.
\`\`\`

## Try it: take it

\`\`\`chess
mode: interactive
fen: 3k4/8/8/3K4/3P4/8/8/8 w - - 0 1
solution: Kd6
goal: Take the opposition
hint: Face the black king with exactly one square between you.
wrong: Kc6 | This wins too, but it isn't the opposition. Face the king directly.
wrong: Ke6 | This wins too, but it isn't the opposition. Face the king directly.
success: Black must step aside, and your pawn follows.
\`\`\`

## A different case: it saves you too

Almost the same position, but now you are Black and it is **your** move.

\`\`\`chess
mode: interactive
flip: true
fen: 3k4/8/8/3K4/3P4/8/8/8 b - - 0 1
solution: Kd7
goal: Save the game with the only move
hint: You can take the opposition yourself.
wrong: Kc7 | White plays Ke6 and gets in front.
wrong: Ke7 | White plays Kc6 and gets in front.
success: One move made the difference between a win and a draw. That is why it is worth counting.
\`\`\`

## From further away

It works at a distance too. If the kings are on the same file with an **odd number** of squares between them, the player to move has to give way in the end.

\`\`\`chess
mode: interactive
fen: 4k3/8/8/8/8/8/4K3/8 b - - 0 1
caption: Five squares between the kings, Black to move. When Black comes to e7, White goes to e3, and so on, until they stand face to face.
\`\`\`

## Practise the win

\`\`\`chess
mode: interactive
respond: true
target: promote
fen: 3k4/8/8/3K4/3P4/8/8/8 w - - 0 1
caption: Take the opposition, get past, then push. The board defends.
\`\`\`

\`\`\`quiz
question: The kings face each other with one square between them, and it is your move. Who has the opposition?
option: You
option: Your opponent
option: Nobody, because the kings are not touching
answer: 2
explain: You have to move, so you have to give way. The opposition belongs to the player who can wait.
\`\`\`
`,
          order: 3,
          difficulty: 3,
          estimatedMinutes: 18,
        },
        {
          slug: 'passed-pawns',
          title: 'Passed Pawns',
          description: 'The runaway pawns that decide endgames',
          content: `
# Passed Pawns

A pawn is **passed** when no enemy pawn can stop it: none in front of it on its own file or on the files beside it. Only pieces can, so your opponent has to use pieces on it.

## Try it: run

\`\`\`chess
mode: interactive
respond: true
target: promote
fen: 8/8/8/8/4P3/8/k7/4K3 w - - 0 1
caption: Black's king is too far away. Push until it queens.
\`\`\`

## Watch: how to make one

White has three pawns against three, and nothing is passed. It takes White two sacrifices to change that.

\`\`\`chess
mode: animate
fen: 6k1/ppp5/8/PPP5/8/8/8/6K1 w - - 0 1
moves: b6! {The middle pawn goes first. Black must take it.} axb6 {Now the c-pawn has a job.} c6! {The second sacrifice pulls the b7-pawn away.} bxc6 {Nobody is left on the a-file.} a6 {Passed, and two steps from queening.} c5 a7 c4 a8=Q+
caption: This is called a breakthrough. Two pawns for a queen.
\`\`\`

## Try it: the other way

This time Black took the first pawn with the c-pawn. Find the way through.

\`\`\`chess
mode: interactive
fen: 6k1/pp6/1p6/P1P5/8/8/8/6K1 w - - 0 1
line: a6 bxa6 c6
goal: Break through
hint: Which black pawn guards the road of your c-pawn? Pull it away.
wrong: cxb6 | Black takes back, and nobody gets through.
success: The b7-pawn had to leave, and now nothing stops the c-pawn.
\`\`\`

## A different case: stop theirs

A passed pawn is only strong while it can move. Put a piece **in front of it** and it becomes a target. A knight or a king does this job best.

\`\`\`chess
mode: interactive
flip: true
fen: 6k1/pp3ppp/8/3P4/4n3/8/PP3PPP/3R2K1 b - - 0 1
solution: Nd6
goal: You are Black. Block the passed pawn
hint: Put the knight straight in front of it.
success: The pawn is stuck, and it even shields your knight from the rook. The knight on d6 still attacks other squares while it blocks.
\`\`\`

## Three rules

- **Push** them when the way is clear.
- Put your **rook behind** them.
- Stop the enemy's with a **piece in front**.

\`\`\`quiz
question: Which of these pawns is passed?
option: A white pawn on e5 with black pawns on d7 and f7
option: A white pawn on e5 with a black pawn on e7
option: A white pawn on e5 with black pawns on a7 and h7
answer: 3
explain: Only the d-, e- and f-files matter for a pawn on e5. The pawns on a7 and h7 can never touch it.
\`\`\`
`,
          order: 4,
          difficulty: 3,
          estimatedMinutes: 18,
        },
        {
          slug: 'two-bishop-mate',
          title: 'Two-Bishop Checkmate',
          description: 'Force mate in the corner with the bishop pair and your king',
          content: `# Two-Bishop Checkmate

K + 2 bishops vs lone king is a **forced win**. The bishops sweep parallel diagonals and the king herds the prey into a corner.

## See the kill

\`\`\`chess
mode: animate
fen: 7k/8/6K1/3B4/8/8/8/2B5 w - - 0 1
moves: Bb2#
caption: Two bishops on parallel diagonals + your king nearby = mate. Bb2 finishes the job.
\`\`\`

## Three things to remember

1. **Any corner works** (unlike B+N mate where only specific corners do)
2. **Bishops side-by-side** form a moving wall the king can't cross
3. **Your king herds**, the bishops cut

## Your move — squeeze it to the corner

\`\`\`chess
mode: interactive
respond: true
target: mate
fen: 6k1/8/6K1/8/3BB3/8/8/8 w - - 0 1
caption: Your move: your bishops sit side by side on d4 and e4 — a moving wall on two colours. Slide them to herd the king toward h8. The board runs the king; keep squeezing, but leave it one square until you're ready to mate (don't stalemate!).
\`\`\`

## Avoid stalemate

As the king nears the corner, **leave it one square** until you're ready to deliver mate. Pushing one move too soon turns a win into a draw.

This mate is rare in practice, but knowing it teaches you how to coordinate pieces — a skill that pays off in every endgame.`,
          order: 5,
          difficulty: 4,
          estimatedMinutes: 20,
        },
      ],
    },

    {
      slug: 'middlegame-strategy',
      title: 'Middlegame Strategy',
      description: 'Positional ideas that guide your plans after the opening',
      level: 'intermediate',
      order: 3,
      icon: 'Brain',
      lessons: [
        {
          slug: 'pawn-structure',
          title: 'Pawn Structure',
          description: 'Pawns are the skeleton of the position — learn to read them',
          content: `
# Pawn Structure

Pieces come and go, but pawns can't move backwards. Their shape tells you **where to attack** and **what to defend**.

## The isolated pawn

No friendly pawn on the files beside it, so only pieces can protect it. Pieces that guard a pawn aren't doing anything else.

\`\`\`chess
mode: interactive
fen: 3r2k1/pp3ppp/5n2/2np4/8/2N1PB2/PP3PPP/3R1K2 w - - 0 1
solution: Nxd5 Bxd5
goal: Win the isolated pawn
hint: Count. How many of your pieces attack d5, and how many defend it?
wrong: Rxd5 | The right target, but start with a cheaper piece. The knight would take your rook.
success: Three attackers against two defenders. A pawn next to it would have changed the count.
\`\`\`

## Doubled pawns

Two pawns on one file. They can't protect each other, but they aren't always bad.

\`\`\`chess
mode: animate
moves: e4 e5 Nf3 Nc6 Bb5 a6 Bxc6 {White gives up a bishop to damage Black's pawns.} dxc6 {Two pawns on the c-file. In an endgame they are hard to use. In return Black has two bishops and an open d-file.}
caption: The Exchange Ruy Lopez. The whole opening is an argument about these pawns.
\`\`\`

## Pawn chains: hit the base

In a chain, each pawn protects the next. The one at the back has nobody behind it. That is the **base**, and it is the place to attack.

\`\`\`chess
mode: interactive
flip: true
fen: rnbqkbnr/ppp2ppp/4p3/3pP3/3P4/8/PPP2PPP/RNBQKBNR b KQkq - 0 3
solution: c5
goal: You are Black. Attack the base of White's chain
hint: White's chain is d4 and e5. Which one is at the back?
wrong: f6 | That hits the front of the chain. It can be useful later, but the base comes first.
success: If the d4-pawn falls, the pawn on e5 falls next.
\`\`\`

## Holes

When a pawn moves forward, it stops guarding the squares beside it. If no other pawn can guard them, they are **holes**, and enemy knights love them. That is what [outposts](/lessons/middlegame-strategy/outposts) are about.

\`\`\`quiz
question: White has pawns on a2, b2, d4, f2, g2 and h2. Which one is isolated?
option: The b2-pawn
option: The d4-pawn
option: The f2-pawn
answer: 2
explain: There is no white pawn on the c-file or the e-file, so no pawn can ever protect d4.
\`\`\`
`,
          order: 1,
          difficulty: 3,
          estimatedMinutes: 18,
        },
        {
          slug: 'open-files-and-rooks',
          title: 'Open Files & Rook Power',
          description: 'Put your rooks where they dominate — on open lines',
          content: `
# Open Files & Rook Power

A rook behind its own pawns does nothing. A rook on an **open file**, a file without pawns, reaches the whole board.

- **Open file**: no pawns at all.
- **Half-open file**: only an enemy pawn, which your rook can attack.

## Try it: take the file

\`\`\`chess
mode: interactive
fen: r4rk1/pp3ppp/2p2n2/8/8/2N5/PPP2PPP/R4RK1 w - - 0 1
solution: Rad1 Rfd1
goal: Put a rook on the open file
hint: Which file has no pawns, apart from the e-file?
wrong: Rfe1 | Also an open file, and a good move. But look for the one that leads to d7 as well.
wrong: Rae1 | Also an open file, and a good move. But look for the one that leads to d7 as well.
success: The first rook on the file usually keeps it.
\`\`\`

## Try it: the seventh rank

The file is only the road. The destination is the **seventh rank**, where the pawns stand.

\`\`\`chess
mode: interactive
fen: r5k1/ppp2ppp/8/8/8/8/PPP2PPP/3R2K1 w - - 0 1
solution: Rd7
goal: Use the open file
hint: Go as deep as you can without being taken.
wrong: Rd8+ | The rook on a8 simply takes yours.
success: c7 is attacked, and Black's rook has to stay and defend.
\`\`\`

## Try it: two rooks on the seventh

Two rooks there are often worth more than a queen.

\`\`\`chess
mode: interactive
fen: 5rk1/1R1R2pp/8/8/8/8/r4PPP/6K1 w - - 0 1
line: Rxg7+ Kh8 Rxh7+ Kg8 Rbg7#
goal: Mate in three
hint: Start with the pawn next to the king, and keep giving check.
success: One rook took the pawns while the other held the rank. Black's own rook took away f8.
\`\`\`

## In your games

1. Look for the file that **will** open, and put a rook there first.
2. **Double** on it if your opponent fights back.
3. Go to the **seventh rank** when you can.

\`\`\`quiz
question: Your opponent has a weak pawn on c6 and you have no c-pawn. What is the c-file for you?
option: Closed
option: Half-open, and a good place for a rook
option: Useless until the pawn is gone
answer: 2
explain: Nothing of yours is in the way, so a rook on the c-file attacks the pawn at once.
\`\`\`
`,
          order: 2,
          difficulty: 3,
          estimatedMinutes: 18,
        },
        {
          slug: 'outposts',
          title: 'Outposts',
          description: 'Plant a knight on a protected square deep in enemy territory',
          content: `
# Outposts

An outpost is a square in enemy territory that **no enemy pawn can attack** and one of your pawns protects. Put a knight there and it can stay for the rest of the game.

## How to check a square

For a square like d5, look at the enemy pawns on the files **beside** it, c and e. If both are gone, or have already moved past, no pawn can ever chase you away.

## Try it: jump in

\`\`\`chess
mode: interactive
fen: r1bq1rk1/pp3ppp/2np1n2/4p3/4P3/2NB1N2/PPP2PPP/R2Q1RK1 w - - 0 1
solution: Nd5
goal: Occupy the outpost
hint: Black's c-pawn is gone and the e-pawn has gone past. Which square can they no longer guard?
success: The e4-pawn supports the knight, and no black pawn can touch it.
\`\`\`

## Watch: remove the piece that guards it

A pawn can't chase the knight, but a piece can trade it off. So trade that piece first.

\`\`\`chess
mode: animate
fen: r1bq1rk1/pp2bppp/2np1n2/4p3/4P3/2N2N2/PPP1BPPP/R1BQ1RK1 w - - 0 1
moves: Bg5 {The bishop goes for the knight on f6, which guards d5.} h6 Bxf6 {A bishop for a knight, on purpose.} Bxf6 Nd5 {The best square on the board, with one defender fewer.}
caption: The fight for a square starts before you go there.
\`\`\`

## A different case: the square in front of an isolated pawn

You are Black. White's pawn on d4 has no neighbours, so White has no pawn that can attack the square in front of it.

\`\`\`chess
mode: interactive
flip: true
fen: r2q1rk1/pp2bppp/2n1bn2/8/3P4/2N2N2/PP2BPPP/R1BQ1RK1 b - - 0 1
solution: Nd5
goal: Block the isolated pawn with a knight
hint: The square straight in front of the pawn.
success: The pawn can't move, and your knight stands on the best square on the board.
\`\`\`

## Don't give them away

Every pawn move leaves squares behind. Before you push, look at the squares that pawn was guarding.

\`\`\`quiz
question: Black has pawns on c7 and e6. Is d5 an outpost for White's knight?
option: Yes, because it is in the centre
option: No, because either pawn can attack it
option: Yes, if White castles first
answer: 2
explain: The e6-pawn already attacks d5, and ...c6 could too. An outpost is a square no pawn can ever attack.
\`\`\`
`,
          order: 3,
          difficulty: 3,
          estimatedMinutes: 18,
        },
        {
          slug: 'good-and-bad-bishops',
          title: 'Good & Bad Bishops',
          description: 'Why some bishops shine and others bite on granite',
          content: `
# Good & Bad Bishops

A bishop only ever sees one colour. If your **own pawns** stand on that colour, they block it.

- **Bad bishop**: your pawns are on its colour.
- **Good bishop**: your pawns are on the other colour.

## See the difference

\`\`\`chess
mode: interactive
fen: 4k3/pp3ppp/3p4/2pPp3/2P1P3/3B4/PP3PPP/4K3 w - - 0 1
caption: A light-squared bishop, with pawns on c4, d5 and e4, all light squares. Try to find it a good square. There isn't one.
\`\`\`

\`\`\`chess
mode: interactive
fen: 4k3/pp3ppp/3p4/2pPp3/2P1P3/8/PP1B1PPP/4K3 w - - 0 1
caption: The same pawns with a dark-squared bishop. It can go to a5, g5 or h6, and nothing of its own is in the way.
\`\`\`

## Try it: trade the bad one

You are Black. Your pawns on c5, d6 and e5 are on dark squares, and so is your bishop on e7. White's good bishop on e3 is on the same colour.

\`\`\`chess
mode: interactive
flip: true
fen: r2qnrk1/pp1nbppp/3p4/2pPp3/2P1P3/2NBB3/PP2QPPP/R4RK1 b - - 0 1
solution: Bg5
goal: Offer your bad bishop for White's good one
hint: Which square puts the two bishops face to face?
success: If White takes, your worst piece is gone, and so is White's best one.
\`\`\`

## A different case: bad but useful

A bad bishop can still be a fine **defender**, because it protects the pawns it stands behind. And if it gets *outside* the pawn chain, it isn't bad at all. The name is a warning, not a verdict.

## Two bishops

\`\`\`chess
mode: interactive
fen: r2q1rk1/pp3ppp/2n2n2/8/8/3BB3/PP3PPP/R2Q1RK1 w - - 0 1
caption: Together, two bishops cover both colours. On an open board like this one, they are usually a little better than two knights.
\`\`\`

## Where to put your pawns

With one bishop left, put your pawns on the **other** colour. The bishop looks after one half of the squares and the pawns after the other half.

\`\`\`quiz
question: You have one bishop left, and it runs on light squares. Where do your pawns belong?
option: On dark squares
option: On light squares, so the bishop protects them
option: It makes no difference
answer: 1
explain: On dark squares they stay out of the bishop's way and guard the squares it can't.
\`\`\`
`,
          order: 4,
          difficulty: 3,
          estimatedMinutes: 18,
        },
        {
          slug: 'space-advantage',
          title: 'Space Advantage',
          description: 'Use advanced pawns to cramp your opponent and maneuver freely',
          content: `
# Space Advantage

Pawns that have gone forward give your pieces **room** behind them. The side with less room keeps bumping into itself.

## Watch: space, and the answer to it

\`\`\`chess
mode: animate
moves: e4 e6 d4 d5 e5 {White takes space. The pawn on e5 keeps Black's knight away from f6.} c5 {Black doesn't sit still, and attacks the base of the chain at once.} c3 {White supports it.} Nc6 Nf3 Qb6 {Black adds more pressure on d4.} a3 {White prepares b4, to take space on the other side too.}
caption: The French Defence, Advance Variation. White has the room, Black has the target.
\`\`\`

## If you have more space

1. **Avoid trades.** Cramped pieces want to be exchanged.
2. **Keep the pawns protected.** If they fall, so does the advantage.
3. **Switch sides.** You can move your pieces across faster.

## If you have less space

1. **Trade pieces.** Each one makes the rest more comfortable.
2. **Attack the pawns** that cramp you.

## Try it: break out

You are Black. You have already attacked the base of the chain. Now hit its front.

\`\`\`chess
mode: interactive
flip: true
fen: r1bqkb1r/pp1n1ppp/2n1p3/3pP3/3P4/3B4/PP1NNPPP/R1BQK2R b KQkq - 0 8
solution: f6
goal: Challenge the pawn that cramps you
hint: The e5-pawn takes f6 and d6 away from you. Which pawn can attack it?
success: White can't keep everything. If the e5-pawn is traded, your pieces can breathe.
\`\`\`

## A different case: too much

Advanced pawns need protecting. If you push so far that your pieces can't support them, they aren't space any more, they are targets. Before you push, count the attackers and defenders of the square.

\`\`\`quiz
question: You have more space, and your opponent offers to trade knights. What is usually best?
option: Trade, because simple positions are easier
option: Avoid the trade and keep your opponent cramped
option: Trade only queens
answer: 2
explain: Your opponent has too many pieces for too little room. Trading solves that problem for them.
\`\`\`
`,
          order: 5,
          difficulty: 3,
          estimatedMinutes: 18,
        },
      ],
    },

    {
      slug: 'advanced-tactics',
      title: 'Advanced Tactics',
      description: 'The combinational motifs that decide sharp middlegames',
      level: 'intermediate',
      order: 4,
      icon: 'Zap',
      lessons: [
        {
          slug: 'zwischenzug',
          title: 'Zwischenzug (In-Between Move)',
          description: 'Insert a forcing move before the "obvious" recapture',
          content: `
# Zwischenzug: the In-Between Move

A German word for *in-between move*. Your opponent takes something and expects you to take back. You play something **more urgent first**, and take back afterwards.

## Watch: one from a real game

White has just taken on d5 and expects 9...Qxd5 10.Nxd5, with an even game.

\`\`\`chess
mode: animate
flip: true
fen: rnbqk2r/1p3ppp/p4b2/2PQ4/8/2N2N2/PP2PPPP/R3KB1R b KQkq - 0 9
moves: Bxc3+! {Not the queen yet. This check also removes the knight that protects White's queen.} bxc3 {White has to answer the check.} Qxd5 {Now the queen is free.}
caption: The same capture, one move later, is worth a whole queen.
\`\`\`

## Try it: before you take back

White's knight has just landed on g6, and it can be taken. It can still be taken next move too.

\`\`\`chess
mode: interactive
flip: true
fen: rn1qk2r/pp3ppp/3bp1N1/3p4/3Pn3/3BB3/PPP2PPP/RN1Q1RK1 b kq - 0 10
line: Bxh2+ Kh1 hxg6
goal: Find the move before the recapture
hint: Which check makes the open h-file more dangerous for White?
wrong: hxg6 | Natural, and fine. But there is a check first that makes it much stronger.
success: Now the same capture opens the h-file straight onto White's king.
\`\`\`

## A different case: they can do it too

If your opponent can play an in-between move, so can your own calculation go wrong. When you plan "I take, they take", check whether **they** have a check first.

## The habit

Before every recapture, ask: *Do I have a check, or a bigger threat, first?*

\`\`\`quiz
question: What kind of move works best as an in-between move?
option: A check, because it has to be answered at once
option: A quiet developing move
option: A move that protects the piece you are about to take back
answer: 1
explain: If your move can be ignored, your opponent uses the time to save the piece you were going to take. A check can't be ignored.
\`\`\`
`,
          order: 1,
          difficulty: 4,
          estimatedMinutes: 15,
        },
        {
          slug: 'the-windmill',
          title: 'The Windmill',
          description: 'A see-saw of discovered checks that strips the board bare',
          content: `# The Windmill

The most **spectacular** tactic in chess. A rook and bishop combine to deliver a chain of discovered checks, harvesting enemy material on every turn.

## Watch the see-saw scythe through

\`\`\`chess
mode: animate
fen: 5r1k/ppp3R1/8/8/8/8/1B3PPP/6K1 w - - 0 1
moves: Rxc7+ {The rook leaves the diagonal, so the bishop gives check.} Kg8 {The only square. The rook on f8 blocks the other one.} Rg7+ {Back again, with check, protected by the bishop.} Kh8 Rxb7+ {The next pawn.} Kg8 Rg7+ Kh8 Rxa7+ {And the last one.} Kg8 Rg7+ Kh8
caption: Every time the rook leaves g7, the bishop on b2 checks. The rook devours the 7th rank pawn by pawn. The king bounces helplessly.
\`\`\`

## The recipe

1. **Bishop** with a clear long diagonal to the enemy king
2. **Rook** that alternates between blocking the diagonal (with check) and capturing
3. **Enemy king** with only ONE shuffle square between

The king is forced to bounce back-and-forth while you eat everything in reach.

## Your move — drive the windmill

\`\`\`chess
mode: interactive
line: Rxc7+ Kg8 Rg7+ Kh8 Rxb7+ Kg8 Rg7+ Kh8 Rxa7+
goal: Take all three pawns
hint: Rook off the diagonal, rook back to g7, and again.
success: Nine moves, and Black never had a choice.
fen: 5r1k/ppp3R1/8/8/8/8/1B3PPP/6K1 w - - 0 1
caption: Your move: start the see-saw. Play Rxc7+ — the rook slides off the long diagonal, so the b2-bishop delivers a discovered check. The king bounces to g8; then Rg7+ drives it back. Keep cycling and devour the 7th rank! Black's rook on f8 shuts in its own king.
\`\`\`

The most famous windmill: **Torre vs Lasker, Moscow 1925** — Torre's rook scythed through Black's pieces and won the queen at the end of the cycle. One of the most beautiful games ever played.`,
          order: 2,
          difficulty: 5,
          estimatedMinutes: 18,
        },
        {
          slug: 'clearance-sacrifice',
          title: 'Clearance Sacrifice',
          description: 'Vacate a square or line — even by giving up material — to let another piece through',
          content: `
# Clearance Sacrifice

Sometimes the piece in your way is **your own**. Move it with so much force that your opponent has no time to use the pause, even if you lose it.

## Watch: clearing a square and a file

White wants the rook on h4, where the knight stands.

\`\`\`chess
mode: animate
fen: 3q1r1k/p3r1pp/1p1b1p2/2p5/3pR2N/1QPn2P1/PP1B1P1P/R5K1 w - - 0 22
moves: Ng6+! {The knight leaves h4 with check.} hxg6 {Taking it also opens the h-file.} Rh4# {The square is free, and the file is open.}
caption: White gave up a knight to get out of White's own way.
\`\`\`

## Try it: clear the file

White's rook would mate on d8, if only something weren't standing in front of it.

\`\`\`chess
mode: interactive
fen: 5rk1/5ppp/1r6/3Qp3/2B1P3/2q3P1/3R1PKP/8 w - - 0 28
line: Qxf7+ Rxf7 Rd8#
goal: Mate in two
hint: Your queen blocks your rook. Where can it go with check?
wrong: Qd8 | Right file, wrong piece. Black's rook just takes the queen.
success: The rook was pulled off the back rank, and the d-file was cleared, in one move.
\`\`\`

## How to spot it

1. Find the move you **wish** you could play.
2. If one of your own pieces is in the way, list its **checks and captures**.
3. If one of them must be answered, your wish comes true next move.

\`\`\`quiz
question: Your bishop blocks your own rook. Which bishop move is the best clearance?
option: The one to the safest square
option: The one with check, even if the bishop can be taken
option: The one that protects the rook
answer: 2
explain: Without a threat, your opponent gets a free move to defend. The check keeps that from happening.
\`\`\`
`,
          order: 3,
          difficulty: 5,
          estimatedMinutes: 15,
        },
        {
          slug: 'interference',
          title: 'Interference',
          description: 'Cut the line between an enemy piece and what it defends',
          content: `
# Interference

Two enemy pieces protect each other along a line. **Put something on the line** and the protection is gone. Usually you can't place your own piece there safely, so you make your opponent do it.

## Watch: the king gets in the way

White's queen on e3 has no time to waste: Black threatens mate. The rook on h2 is protected by the rook on h8, all the way down the h-file.

\`\`\`chess
mode: animate
fen: 7r/p4pk1/1pp3p1/8/6q1/4Q3/PP1R1P1r/5KN1 w - - 0 39
moves: Qe5+ {Check, and the queen also looks at h2.} f6 {Black blocks and attacks the queen.} Qc7+ {Check again, still looking at h2.} Kh6 {The king steps onto the h-file, right between its own rooks.} Qxh2+ {The rook on h8 no longer protects this one.}
caption: Black's king cut the line between Black's rooks.
\`\`\`

## Try it: make them block

Black's queen on d4 is protected by the rook on d8. A check changes that.

\`\`\`chess
mode: interactive
fen: 2brkb1r/pp2pppp/8/8/3q4/3B4/PPP2PPP/R2QR1K1 w k - 0 1
line: Bb5+ Bd7 Qxd4
goal: Win the queen
hint: The bishop on d3 blocks your own queen. Move it with check, and see what Black can put in the way.
success: Black's bishop landed between the rook and the queen. If the rook had blocked instead, it would have been pinned, with the same result.
\`\`\`

This one is worth remembering. It happens in many openings when a queen takes a pawn on d4 too early.

## How to spot it

1. What **protects** the piece I want?
2. Does it protect along a line, as a rook, bishop or queen does?
3. Which check forces a piece, or the king, onto that line?

\`\`\`quiz
question: Which defender can't be stopped by interference?
option: A rook
option: A bishop
option: A knight
answer: 3
explain: A knight jumps, so there is no line to cut. Interference works only against rooks, bishops and queens.
\`\`\`
`,
          order: 4,
          difficulty: 5,
          estimatedMinutes: 15,
        },
        {
          slug: 'desperado',
          title: 'The Desperado',
          description: 'A doomed piece sells itself as dearly as possible',
          content: `
# The Desperado

A piece that is **lost anyway** should take something with it.

## Try it: sell the knight

You are Black. A pawn forks your knights, so one of them will go. Or will it?

\`\`\`chess
mode: interactive
flip: true
fen: 4k3/pp3ppp/8/2n1n3/3P4/5B2/PP3PPP/4K3 b - - 0 1
line: Nxf3+ gxf3 Ne6
goal: Come out of the fork without losing a piece
hint: One of the knights can take something, with check.
wrong: Ncd3+ | Not bad: the knights now protect each other. But one of them can win something first.
success: The doomed knight cost White a bishop, and the check gave you time to save the other one.
\`\`\`

## A different case: the rook that wants to be taken

You are Black and a queen behind. But look at your king: it has **no legal move**. If your rook disappeared, it would be stalemate.

\`\`\`chess
mode: interactive
respond: true
flip: true
target: hold 10
fen: 7k/5Q2/8/8/8/6K1/8/r7 b - - 0 1
hint: Give check next to the king, every move.
caption: Keep checking with the rook, right in the king's face. If White takes it, the game is a draw. Players call it the mad rook.
\`\`\`

## The habit

When you see that a piece is lost, stop and ask:

- What is the **most** it can take?
- Can it take it **with check**?
- If it disappears, am I **stalemated**?

\`\`\`quiz
question: Your bishop is trapped and will be lost. It can take a pawn now. Should it?
option: No, it is better to keep the bishop as long as possible
option: Yes, a pawn is better than nothing, unless something bigger is available
option: Only if the pawn is passed
answer: 2
explain: A lost piece costs the same either way. Take the best price you can get.
\`\`\`
`,
          order: 5,
          difficulty: 4,
          estimatedMinutes: 15,
        },
      ],
    },
    {
      slug: 'strategic-thinking',
      title: 'Strategic Thinking',
      description: 'The planning skills that separate good players from great ones',
      level: 'intermediate',
      order: 5,
      icon: 'Lightbulb',
      lessons: [
        {
          slug: 'piece-values-and-trading',
          title: 'Piece Values & Trading',
          description: 'Know what your pieces are worth and when to swap them',
          content: `# Piece Values & Trading

Every piece has a price. Knowing it tells you instantly whether a trade is good, bad, or a disaster.

## The point system

\`\`\`chess
mode: interactive
fen: rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1
caption: Pawn = 1 · Knight = 3 · Bishop = 3 · Rook = 5 · Queen = 9 · King = priceless. Memorize these — they guide every capture.
\`\`\`

## A good trade wins material

\`\`\`chess
mode: animate
fen: 4k3/8/8/6r1/8/4B3/8/4K3 w - - 0 1
moves: Bxg5
caption: Bishop (3) takes rook (5) — you gain 2 points of material. A clearly good trade.
\`\`\`

## The trading rules

1. **Trade when you're ahead** — fewer pieces makes your extra material decisive
2. **Avoid trades when behind** — you need pieces on the board to create chances
3. **Trade your bad pieces** for the opponent's good ones
4. **Never trade a higher value for a lower** unless it wins something bigger (a mate, a fork, a promotion)

## Your move — count, then capture

\`\`\`chess
mode: interactive
fen: 4k3/8/8/3q4/4P3/8/8/4K3 w - - 0 1
solution: exd5
goal: Win the hanging queen
hint: Your e4-pawn captures diagonally — what's sitting on d5?
success: exd5 — a 1-point pawn wins a 9-point queen. Always check what's hanging.
caption: Your move: the humble e4-pawn can snap off the queen! Win 9 points for free.
\`\`\`

## A different case: count the whole exchange

Black's pawn on d5 is attacked twice and protected twice. Should you take it?

\`\`\`chess
mode: animate
fen: 3r2k1/pp3ppp/2n1p3/3p4/8/2N5/PP3PPP/3R2K1 w - - 0 1
moves: Nxd5? {A pawn for free?} exd5 {No. A knight for a pawn.} Rxd5 Rxd5 {And now the rook as well.}
caption: Count the attackers, count the defenders, and look at which piece has to go first.
\`\`\`

Counting material is the first habit of every strong player. Do it every move.

\`\`\`quiz
question: You are a rook ahead. Your opponent offers to trade queens. What is usually best?
option: Refuse, to keep attacking chances
option: Accept, because your extra rook matters more on an empty board
option: Offer a draw
answer: 2
explain: When you are ahead, trades bring the win closer. When you are behind, avoid them.
\`\`\`
`,
          order: 1,
          difficulty: 1,
          estimatedMinutes: 12,
        },
        {
          slug: 'prophylaxis',
          title: 'Prophylaxis',
          description: "Stop your opponent's plan before you push your own",
          content: `
# Prophylaxis

A long word for a simple habit: **before you play your own idea, look at your opponent's**.

## The question

*If it were their move now, what would they play?* If the answer is annoying, consider stopping it.

## Try it: keep a piece out

White wants a quiet game with the bishop on c4 and the knight on f3. Black would like to pin that knight.

\`\`\`chess
mode: interactive
fen: r1bqk2r/ppp2ppp/2np1n2/2b1p3/2B1P3/2NP1N2/PPP2PPP/R1BQK2R w KQkq - 0 6
solution: h3
goal: Stop ...Bg4 before it happens
hint: Take the g4-square away with a pawn.
success: No pin, and ...Ng4 is gone too. Your knight stays free.
\`\`\`

## Try it: protect your best piece

White's bishop on d3 aims at Black's king. Black would like to attack it with a knight.

\`\`\`chess
mode: interactive
fen: r2q1rk1/pp2bppp/2n1bn2/3p4/3P4/2NBPN2/PP3PPP/R1BQ1RK1 w - - 0 1
solution: a3
goal: Stop ...Nb4
hint: Which small pawn move guards b4?
success: The bishop stays on its best diagonal, for the price of one small move.
\`\`\`

## A different case: when not to

You can't stop everything. If your opponent's idea isn't dangerous, or your own is faster, go ahead. A position full of little pawn moves goes nowhere.

Ask two things: *How much does it hurt if I let it happen? What does it cost me to stop it?*

\`\`\`quiz
question: You can see your opponent's plan, but your own attack mates two moves earlier. What do you do?
option: Stop their plan first, to be safe
option: Continue the attack
option: Offer a draw
answer: 2
explain: Prophylaxis is about the threats that matter. A plan that comes too late doesn't.
\`\`\`
`,
          order: 2,
          difficulty: 4,
          estimatedMinutes: 15,
        },
        {
          slug: 'two-weaknesses',
          title: 'The Principle of Two Weaknesses',
          description: 'One weakness rarely loses — two usually do',
          content: `
# The Principle of Two Weaknesses

One weakness can usually be defended. **Two**, far apart, can't, because the defender can't be in two places at once.

## Watch: a passed pawn and a king

Both sides have three pawns on the right, and White has one more on the left. That pawn is Black's first problem. The pawns on the right are the second.

\`\`\`chess
mode: animate
fen: 8/5p2/4k1p1/7p/P3K2P/6P1/5P2/8 w - - 0 1
moves: a5 {The pawn runs. The black king has to go after it.} Kd6 a6 Kc6 Ke5 {White doesn't defend it. The other side is where the game is won.} Kb6 Kf6 Kxa6 {Black has solved the first problem...} Kxf7 {...and is far too far away for the second.} Kb5 Kxg6 Kc4 Kxh5 {White will have a new queen soon.}
caption: The a-pawn was never meant to queen. It was meant to be chased.
\`\`\`

## Now you

\`\`\`chess
mode: interactive
respond: true
target: promote
fen: 8/5p2/4k1p1/7p/P3K2P/6P1/5P2/8 w - - 0 1
hint: Push the a-pawn until the king goes after it, then walk your king to the other pawns.
caption: Use the a-pawn as bait, then win on the other side.
\`\`\`

## How to use it

1. **Tie them down** to one weakness, like a pawn that needs guarding.
2. **Open a second front** as far away as you can.
3. **Switch** between them. Your pieces have open lines; theirs are stuck behind their pawns.

You don't need to hurry. The defender has to be right on both sides, every move.

\`\`\`quiz
question: Your opponent's rook is stuck guarding a weak a-pawn. What is a good plan?
option: Attack the a-pawn with everything you have
option: Create a second target on the kingside
option: Trade rooks at once, whatever it costs
answer: 2
explain: One weakness is already holding one defender. A second one, far away, needs a defender that isn't there.
\`\`\`
`,
          order: 3,
          difficulty: 4,
          estimatedMinutes: 15,
        },
        {
          slug: 'improve-your-worst-piece',
          title: 'Improve Your Worst Piece',
          description: "The simplest plan when you don't know what to do",
          content: `
# Improve Your Worst Piece

No tactics, no obvious plan? Then ask: **which of my pieces is doing the least?** Make that one better.

## Try it: the sleeping bishop

\`\`\`chess
mode: interactive
fen: r1bq1rk1/ppp2ppp/2np1n2/2b1p3/2B1P3/2NP1N2/PPP2PPP/R1BQ1RK1 w - - 0 1
solution: Bg5
goal: Give your least active piece a job
hint: One of your minor pieces has not moved yet. Where would it annoy Black?
success: From doing nothing to pinning the knight on f6.
\`\`\`

## Try it: the sleeping rook

\`\`\`chess
mode: interactive
fen: 3r2k1/pp3ppp/2n5/8/8/2N5/PP3PPP/R5K1 w - - 0 1
solution: Rd1
goal: Give your least active piece a job
hint: Black owns the open file. Your rook is asleep in the corner.
wrong: Re1 | An open file too, but Black's rook would then come in on d2.
success: Your rook challenges Black's best piece.
\`\`\`

## Watch: a knight that takes the long way

Sometimes the good square is three moves away. In the Ruy Lopez, White's knight goes from b1 all the way to g3.

\`\`\`chess
mode: animate
fen: r1bq1rk1/2pnbppp/p2p1n2/1p2p3/3PP3/1BP2N1P/PP3PP1/RNBQR1K1 w - - 1 11
moves: Nbd2 {Developed, but it blocks the bishop on c1. This is only a stop on the way.} Bb7 Bc2 {Protects e4, so the knight is free to move on.} Re8 Nf1 {It looks like a step back.} Bf8 Ng3 {Its real home. It protects e4 and looks at f5.}
caption: Three moves for one knight. It is worth it when the centre is stable and nothing urgent is happening.
\`\`\`

## The method

1. Go through your pieces one by one.
2. Find the one with the fewest useful squares.
3. Ask where it **would** be good, then find a route.

\`\`\`quiz
question: When is a slow, three-move knight journey a bad idea?
option: When the centre is closed
option: When there are open lines and your opponent has threats
option: When your other pieces are already good
answer: 2
explain: Long routes cost time. In an open position with threats in the air, you don't have it.
\`\`\`
`,
          order: 4,
          difficulty: 3,
          estimatedMinutes: 12,
        },
      ],
    },

    // === ADVANCED MODULES ===
    {
      slug: 'popular-openings',
      title: 'Popular Openings',
      description: 'Study the most played chess openings',
      level: 'advanced',
      order: 1,
      icon: 'BookOpen',
      lessons: [
        {
          slug: 'italian-game',
          title: 'Italian Game',
          description: 'Classic opening aiming for center control',
          content: `# The Italian Game

The oldest opening in chess. White grabs the center and aims a bishop straight at **f7** — Black's most vulnerable square.

## See the opening

\`\`\`chess
mode: animate
fen: rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1
moves: e4 e5 Nf3 Nc6 Bc4
autoplay: true
caption: 1.e4 e5  2.Nf3 Nc6  3.Bc4 — the Italian. White's bishop already eyes f7.
\`\`\`

## Your move — answer the Italian

\`\`\`chess
mode: interactive
flip: true
fen: r1bqkbnr/pppp1ppp/2n5/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R b KQkq - 4 4
solution: Bc5 Nf6
goal: You are Black. Develop a piece
hint: There are two good answers. Both bring out a kingside piece.
wrong: h6 | It stops Ng5, but it costs a move. Develop first.
success: 3...Bc5 is the calm Giuoco Piano, 3...Nf6 the sharper Two Knights. Both are good.
\`\`\`

## Three flavors

| Variation | Black's reply | Character |
|---|---|---|
| **Giuoco Piano** | 3...Bc5 | Calm, classical |
| **Two Knights** | 3...Nf6 | Sharper — White can play 4.Ng5! |
| **Evans Gambit** | (after 3...Bc5) 4.b4!? | White sacs a pawn for tempo |

## Try the Giuoco

\`\`\`chess
mode: animate
fen: rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1
moves: e4 e5 Nf3 Nc6 Bc4 Bc5 {The bishops mirror each other.} c3 {A quiet move with a plan: d4 next.} Nf6 {Black attacks e4 at once.} d4 {White takes the centre with a gain of time on the bishop.}
caption: The Giuoco Piano main line — calm development, then White breaks with d4 to claim the center.
\`\`\`

**Rule of thumb:** develop quickly, castle, then break with d4.

## Learn it by heart

Watching a line is not the same as remembering it. In the [opening trainer](/openings/italian-game) you play the main lines move by move, first with help and then from memory.

\`\`\`quiz
question: What does the bishop on c4 look at?
option: The f7-pawn
option: The h7-pawn
option: The b7-pawn
answer: 1
explain: Only the king guards f7 at the start, which is why so many Italian tricks happen there.
\`\`\`
`,
          order: 1,
          difficulty: 3,
          estimatedMinutes: 25,
        },
        {
          slug: 'ruy-lopez',
          title: 'Ruy Lopez',
          description: 'The "Spanish Torture" — one of the most respected openings in chess',
          content: `# The Ruy Lopez

Named after a 16th-century Spanish priest. Played at every level for 500 years — including most world championship matches. Nickname: **"Spanish Torture"**.

## Watch the squeeze

\`\`\`chess
mode: animate
fen: rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1
moves: e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O
autoplay: true
caption: The bishop pressures the c6-knight (which defends e5). White finishes development and starts a slow strategic squeeze.
\`\`\`

## Your move — the main reply

\`\`\`chess
mode: interactive
flip: true
fen: r1bqkbnr/pppp1ppp/2n5/1B2p3/4P3/5N2/PPPP1PPP/RNBQK2R b KQkq - 3 3
solution: a6 Nf6
goal: You are Black. Choose a main reply
hint: Ask the bishop a question, or attack e4.
success: 3...a6 makes the bishop decide. 3...Nf6 is the solid Berlin Defence.
\`\`\`

## The three main responses for Black

- **Morphy** (3...a6) — kicks the bishop, lets it choose
- **Berlin** (3...Nf6) — solid as concrete, drawn World Championship matches
- **Exchange** (after 3...a6 4.Bxc6) — trade now, target Black's doubled pawns

## Why play it as White?

Slow, strategic, **rich middlegames**. The Ruy Lopez doesn't give knockouts — it gives you a tiny edge that grows for 40 moves. The world champion's choice.

## Learn it by heart

Watching a line is not the same as remembering it. In the [opening trainer](/openings/ruy-lopez) you play the main lines move by move, first with help and then from memory.

\`\`\`quiz
question: Why does White put the bishop on b5?
option: To give check
option: To put pressure on the knight that protects e5
option: To trade queens
answer: 2
explain: The knight on c6 guards e5. Pressure on the guard is pressure on the pawn.
\`\`\`
`,
          order: 2,
          difficulty: 4,
          estimatedMinutes: 25,
        },
        {
          slug: 'sicilian-defense',
          title: 'Sicilian Defense',
          description: "Black's most aggressive and popular answer to 1.e4",
          content: `# The Sicilian Defense

Black's **most popular** answer to 1.e4 — and the most combative. Black plays for a win, not a draw.

## The Open Sicilian

\`\`\`chess
mode: animate
fen: rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1
moves: e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3
autoplay: true
caption: Black trades a flank pawn (c5) for a center pawn (d4). Half-open c-file for rook play, sharp middlegames — exactly what Black wanted.
\`\`\`

## Your move — enter the Najdorf

\`\`\`chess
mode: interactive
flip: true
fen: rnbqkb1r/pp2pppp/3p1n2/8/3NP3/2N5/PPP2PPP/R1BQKB1R b KQkq - 2 5
solution: a6
goal: You are Black. Play the Najdorf
hint: A small pawn move that keeps White's pieces out of b5.
wrong: g6 | That is the Dragon, also a good Sicilian. The Najdorf move is even smaller.
wrong: Nc6 | That is the Classical, also a good Sicilian. The Najdorf move is even smaller.
wrong: e6 | That is the Scheveningen, also a good Sicilian. The Najdorf move is even smaller.
success: It looks slow, but it takes b5 away from White and prepares ...e5 and ...b5.
\`\`\`

## Pick your flavor

| Variation | Black's move | Style |
|---|---|---|
| **Najdorf** | 5...a6 | Razor-sharp, world-champion favorite |
| **Dragon** | ...g6 | Fianchetto + ...Bg7 dragon-like |
| **Classical** | ...Nc6 | Solid central setup |
| **Taimanov** | ...e6 + ...Nc6 | Flexible, modern |

## Why Sicilian players love it

Asymmetry = imbalance = winning chances. If you want to play 1...e5 and slowly draw, choose a different defense. If you want to **fight**, this is your weapon.

## Learn it by heart

Watching a line is not the same as remembering it. In the [opening trainer](/openings/sicilian-defense) you play the main lines move by move, first with help and then from memory.

\`\`\`quiz
question: What does Black get for trading the c-pawn for White's d-pawn?
option: An extra pawn
option: A half-open c-file and more centre pawns
option: A safer king
answer: 2
explain: Black keeps both centre pawns, and a rook on c8 will have a file to work on.
\`\`\`
`,
          order: 3,
          difficulty: 4,
          estimatedMinutes: 25,
        },
        {
          slug: 'queens-gambit',
          title: "Queen's Gambit",
          description: 'A classical queenside opening that fights for the center',
          content: `# The Queen's Gambit

The Netflix-famous opening. White offers a c-pawn to **deflect** Black's d5-pawn — winning control of the center, not really losing a pawn.

## The opening move

\`\`\`chess
mode: animate
fen: rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1
moves: d4 d5 c4
autoplay: true
caption: 1.d4 d5  2.c4 — offering the c-pawn. The "gambit" is half-fake: White usually gets the pawn back.
\`\`\`

## Your move — try to keep the pawn

\`\`\`chess
mode: interactive
respond: true
flip: true
fen: rnbqkbnr/ppp1pppp/8/3p4/2P5/8/PP1PPPPP/RNBQKBNR b KQkq c3 0 2
caption: You're Black. Go ahead — grab the gambit pawn with dxc4. Now watch: the board answers, and White simply plays e3 and Bxc4 to win it straight back. The point was never the pawn — it's the centre.
\`\`\`

## The Queen's Gambit Declined (the main line)

\`\`\`chess
mode: animate
fen: rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1
moves: d4 d5 c4 e6 Nc3 Nf6 Bg5 Be7 e3 O-O
autoplay: true
caption: ...e6 supports d5 and Black develops solidly. The QGD has been a championship-level opening for over a century.
\`\`\`

## Three ways Black can answer

- **Declined** (2...e6) — solid, classical
- **Slav** (2...c6) — defends d5 AND keeps the c8-bishop free
- **Accepted** (2...dxc4) — grabs the pawn, gives up center

A timeless, deeply strategic opening.

## Learn it by heart

Watching a line is not the same as remembering it. In the [opening trainer](/openings/queens-gambit) you play the main lines move by move, first with help and then from memory.

\`\`\`quiz
question: If Black takes on c4 and tries to keep the pawn, what usually happens?
option: White wins it back and gets a good centre
option: Black stays a pawn ahead
option: The game is a draw
answer: 1
explain: White plays e3 or e4 and takes on c4 with the bishop. Holding on with ...b5 weakens Black's queenside.
\`\`\`
`,
          order: 4,
          difficulty: 4,
          estimatedMinutes: 25,
        },
        {
          slug: 'french-defense',
          title: 'French Defense',
          description: 'A solid, counterattacking answer to 1.e4',
          content: `# The French Defense

Solid as concrete. Black lets White build a big center — then **detonates** it with ...c5.

## The starting position

\`\`\`chess
mode: animate
fen: rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1
moves: e4 e6 d4 d5
autoplay: true
caption: 1.e4 e6  2.d4 d5 — Black challenges the center immediately. White's e4 and Black's d5 stare each other down.
\`\`\`

## Your move — detonate the centre

\`\`\`chess
mode: interactive
flip: true
fen: rnbqkbnr/ppp2ppp/4p3/3pP3/3P4/8/PPP2PPP/RNBQKBNR b KQkq - 0 3
solution: c5
goal: You are Black. Attack White's centre
hint: Hit the base of the chain, the pawn on d4.
success: This break is the heart of the French. Black gives White space and then attacks what holds it up.
\`\`\`

## The signature break — ...c5

\`\`\`chess
mode: animate
moves: e4 e6 d4 d5 e5 {White gains space and shuts in the bishop on c8.} c5 {The base of the chain comes under attack.} c3 {White wants to keep a pawn on d4.} Nc6 {A second attacker.} Nf3 Qb6 {A third, and the b2-pawn is attacked too.}
flip: true
caption: Everything Black does in the next ten moves is aimed at d4.
\`\`\`

## Pick a flavor

| Variation | White plays | Style |
|---|---|---|
| **Advance** | 3.e5 | Space-grab; Black hits back with ...c5 |
| **Winawer** | 3.Nc3 Bb4 | Sharp, doubled-pawn theme |
| **Tarrasch** | 3.Nd2 | Flexible, low-risk |
| **Exchange** | 3.exd5 | Symmetric, dull |

The French isn't flashy — but it scores. Karpov made a career of it.

## Learn it by heart

Watching a line is not the same as remembering it. In the [opening trainer](/openings/french-defense) you play the main lines move by move, first with help and then from memory.

\`\`\`quiz
question: Which black piece usually has the hardest time in the French?
option: The bishop on c8
option: The knight on g8
option: The queen
answer: 1
explain: The pawn on e6 stands in its way. Many French plans are about solving that.
\`\`\`
`,
          order: 5,
          difficulty: 4,
          estimatedMinutes: 25,
        },
        {
          slug: 'caro-kann',
          title: 'Caro-Kann Defense',
          description: 'Solid like the French, but with a free light-squared bishop',
          content: `# The Caro-Kann Defense

As solid as the French — but Black **frees the light-squared bishop first**. Karpov's other favorite.

## Watch the main line

\`\`\`chess
mode: animate
fen: rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1
moves: e4 c6 d4 d5 Nc3 dxe4 Nxe4 Bf5
autoplay: true
caption: The Classical Caro-Kann: ...Bf5 frees the c8-bishop BEFORE locking it in with ...e6. Solid AND active.
\`\`\`

## Your move — free the bishop

\`\`\`chess
mode: interactive
flip: true
fen: rnbqkbnr/pp2pppp/2p5/8/3PN3/8/PPP2PPP/R1BQKBNR b KQkq - 0 4
solution: Bf5
goal: You are Black. Free your bishop
hint: It attacks the knight on e4, and it has to go out before ...e6.
wrong: e6 | Solid, but it locks the bishop in. That was the thing to avoid.
success: The bishop is outside the pawns. In the French it would still be on c8.
\`\`\`

## Why positional players love it

- **Sound, reliable** structure — few targets for White
- **Bishop gets out** to f5 or g4
- **Better endgames** than the French
- Patience pays off

## Variations

- **Classical** (4...Bf5) — the principled main line
- **Advance** (3.e5) — space-grabbing; Black plays ...Bf5 and prepares ...c5 or ...e6
- **Panov-Botvinnik** (3.exd5 cxd5 4.c4) — sharp, isolated-pawn middlegames

A workhorse defense. If you want positions where you grind for a win in the endgame, this is your tool.

## Learn it by heart

Watching a line is not the same as remembering it. In the [opening trainer](/openings/caro-kann) you play the main lines move by move, first with help and then from memory.

\`\`\`quiz
question: What is the main difference from the French?
option: Black attacks e4 with a knight
option: The bishop on c8 can come out
option: Black castles queenside
answer: 2
explain: With ...c6 instead of ...e6, the diagonal of the bishop stays open.
\`\`\`
`,
          order: 6,
          difficulty: 4,
          estimatedMinutes: 25,
        },
        {
          slug: 'english-opening',
          title: 'English Opening',
          description: 'A flexible flank opening that fights for the center from the side',
          content: `# The English Opening

**1.c4** — stake a claim on d5 from the side. Flexible, strategic, and a great way to dodge mainstream 1.e4 / 1.d4 theory.

## The Reversed Sicilian

\`\`\`chess
mode: animate
fen: rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1
moves: c4 e5 Nc3 Nf6 Nf3 Nc6 g3 d5 cxd5 Nxd5
autoplay: true
caption: White plays a Sicilian setup with an extra tempo. Fianchetto on g3, then play down the long diagonal.
\`\`\`

## Your move — complete the fianchetto

\`\`\`chess
mode: interactive
fen: r1bqkb1r/pppp1ppp/2n2n2/4p3/2P5/2N3P1/PP1PPP1P/R1BQKBNR w KQkq - 0 4
solution: Bg2
goal: Finish the fianchetto
hint: The g3-pawn made room for a piece.
success: The bishop looks all the way down the long diagonal, through d5 to b7.
\`\`\`

## Why play the English

- **Flexible** — can transpose to Queen's Gambit, Catalan, even Sicilian structures
- **Avoid theory** — 1.e4 and 1.d4 have huge databases; the English keeps your opponent thinking
- **Strategic play** — long maneuvering, less tactical chaos

## Setups you'll meet

| Black's reply | Name |
|---|---|
| 1...e5 | Reversed Sicilian |
| 1...c5 | Symmetrical English |
| 1...Nf6 | King's Indian setups |
| 1...e6 | Transposes to Queen's Gambit lines |

The English is the **chameleon** of openings. Botvinnik and Kasparov played it for a reason.

\`\`\`quiz
question: The pawn on c4 fights for which centre square?
option: d5
option: e4
option: f5
answer: 1
explain: It controls d5 from the side, without putting a pawn in the centre yet.
\`\`\`
`,
          order: 7,
          difficulty: 4,
          estimatedMinutes: 22,
        },
        {
          slug: 'london-system',
          title: 'London System',
          description: 'An easy-to-learn setup you can play against almost anything',
          content: `# The London System

The opening you can learn in one afternoon. White develops the **same way** against almost everything. Beloved by club players and increasingly by elites too.

## The setup, every time

\`\`\`chess
mode: animate
fen: rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1
moves: d4 d5 Nf3 Nf6 Bf4 e6 e3 Bd6 Bg3 O-O Bd3 c5 c3 Nc6 Nbd2
autoplay: true
caption: The whole London System unfolds: Bf4, e3, Bd3, c3, Nbd2. Memorize the pattern and you have an opening for life.
\`\`\`

## Your move — bishop OUT first

\`\`\`chess
mode: interactive
fen: rnbqkbnr/ppp1pppp/8/3p4/3P4/5N2/PPP1PPPP/RNBQKB1R w KQkq - 0 3
solution: Bf4
goal: Play the London move
hint: Which piece has to come out before you play e3?
wrong: e3 | Playable, but the bishop on c1 is now shut in. In the London it goes first.
success: The bishop is outside the pawn chain. Now e3 is safe to play.
\`\`\`

## The middlegame plan

\`\`\`chess
mode: animate
fen: r1bq1rk1/pp3ppp/2nbpn2/2pp4/3P4/2PBPNB1/PP1N1PPP/R2Q1RK1 w - - 5 9
moves: Ne5
caption: Once developed, the standard plan: Ne5 lands a knight in the center, often followed by f4 and a kingside attack.
\`\`\`

## Why London is everywhere

- **Easy to learn** — one setup against nearly every defense
- **Solid** — hard for Black to crack
- **Plays itself** — once you know the moves, low memory load

Watch out for: ...c5 and ...Qb6 (hitting b2 and d4) — Black's standard counter. Otherwise, you're cruising.

## Learn it by heart

Watching a line is not the same as remembering it. In the [opening trainer](/openings/london-system) you play the main lines move by move, first with help and then from memory.

\`\`\`quiz
question: When does the bishop go to f4?
option: After e3
option: Before e3
option: Only after castling
answer: 2
explain: After e3 the bishop is shut in behind its own pawn.
\`\`\`
`,
          order: 8,
          difficulty: 3,
          estimatedMinutes: 22,
        },
        {
          slug: 'kings-indian-defense',
          title: "King's Indian Defense",
          description: 'Let White build a big center — then blow it up with a kingside attack',
          content: `# The King's Indian Defense

A **fighting** defense. Black lets White build a huge center — then blows it up with a kingside pawn storm. Not for the faint-hearted.

## See the setup

\`\`\`chess
mode: animate
fen: rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1
moves: d4 Nf6 c4 g6 Nc3 Bg7 e4 d6 Nf3 O-O
autoplay: true
caption: Black fianchettoes the dark-squared bishop, castles, and prepares to fight the center from a distance.
\`\`\`

## Your move — strike the centre

\`\`\`chess
mode: interactive
flip: true
fen: rnbq1rk1/ppp1ppbp/3p1np1/8/2PPP3/2N2N2/PP2BPPP/R1BQK2R b KQ - 3 6
solution: e5
goal: You are Black. Challenge the centre
hint: Attack d4 with a pawn, and open the way for your g7-bishop.
success: If White closes the centre with d5, the race begins: White on the queenside, Black against the king.
\`\`\`

## The classic race

\`\`\`chess
mode: animate
fen: rnbq1rk1/ppp1ppbp/3p1np1/8/2PPP3/2N2N2/PP3PPP/R1BQKB1R w KQ - 1 6
moves: Be2 e5 d5 a5 O-O Na6 Ne1 Nd7
autoplay: true
caption: After ...e5, the center locks. Black starts ...f5-f4-g5-g4 storming the kingside while White attacks on the queenside. Race time.
\`\`\`

## The big bet

The KID is a **bet that you'll attack the king faster than the opponent attacks your queen**. Win the race, win the game. The favorite opening of Fischer and Kasparov.

## Learn it by heart

Watching a line is not the same as remembering it. In the [opening trainer](/openings/kings-indian-defense) you play the main lines move by move, first with help and then from memory.

\`\`\`quiz
question: In the main line the centre is closed. Where does Black usually attack?
option: On the kingside
option: On the queenside
option: In the centre
answer: 1
explain: Black's pawns point that way, and ...f5 starts the attack. White plays on the other side.
\`\`\`
`,
          order: 9,
          difficulty: 4,
          estimatedMinutes: 25,
        },
        {
          slug: 'scandinavian-defense',
          title: 'Scandinavian Defense',
          description: 'Challenge the e4-pawn immediately with 1...d5',
          content: `# The Scandinavian Defense

The most direct answer to 1.e4: **hit back with 1...d5 immediately**. No theory to memorize, no traps to fear.

## The simplest defense in chess

\`\`\`chess
mode: animate
fen: rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1
moves: e4 d5 exd5 Qxd5 Nc3 Qa5 d4 Nf6
autoplay: true
caption: 1...d5! After exd5 Qxd5, the queen retreats to a5 and Black gets a sound, easy-to-play position.
\`\`\`

## Your move — develop the free bishop

\`\`\`chess
mode: interactive
flip: true
fen: rnb1kbnr/ppp1pppp/8/q7/3P4/2N5/PPP2PPP/R1BQKBNR b KQkq - 2 4
solution: Nf6 c6 Bf5
goal: You are Black. Make a useful developing move
hint: Bring out a kingside piece, free your bishop, or give your queen a way back.
success: All three are good: ...Nf6 develops, ...c6 gives the queen a retreat, and ...Bf5 frees the bishop.
\`\`\`

## Two flavors

- **3...Qa5** — classic retreat, well-tested
- **3...Qd6** — modern and flexible, popular at all levels

## A gambit version too

\`\`\`chess
mode: animate
fen: rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1
moves: e4 d5 exd5 Nf6
autoplay: true
caption: The 2...Nf6 gambit — Black delays the recapture for faster development. Sharper, riskier.
\`\`\`

## Who should play it?

Players who want a **reliable defense without memorizing 30 moves**. The Scandinavian rewards understanding over preparation.

## Learn it by heart

Watching a line is not the same as remembering it. In the [opening trainer](/openings/scandinavian-defense) you play the main lines move by move, first with help and then from memory.

\`\`\`quiz
question: What does Black pay for the simple play in the Scandinavian?
option: A pawn
option: Some time, because the queen is attacked
option: The right to castle
answer: 2
explain: After 3.Nc3 the queen has to move again. In return the position is easy to understand.
\`\`\`
`,
          order: 10,
          difficulty: 3,
          estimatedMinutes: 22,
        },
        {
          slug: 'nimzo-indian-defense',
          title: 'Nimzo-Indian Defense',
          description: "Pin the knight and play against White's pawn structure",
          content: `# The Nimzo-Indian Defense

The deepest strategic battle in opening theory: **bishop pair vs damaged pawns**. Both sides get something, and the play decides which matters more.

## The defining move

\`\`\`chess
mode: animate
fen: rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1
moves: d4 Nf6 c4 e6 Nc3 {White wants to play e4 next.} Bb4 {The knight is pinned, so e4 would lose a pawn.}
autoplay: true
caption: 3...Bb4 — the Nimzo. Pinning the knight, ready to trade it for the bishop and damage White's structure.
\`\`\`

## Your move — play against the pawns

\`\`\`chess
mode: interactive
flip: true
fen: rnbqk2r/pppp1ppp/4pn2/8/2PP4/P1P5/4PPPP/R1BQKBNR b KQkq - 0 5
solution: c5
goal: You are Black. Fix White's doubled pawns where they are
hint: Stop the pawn on c4 from ever moving forward.
wrong: O-O | A good move too. But look for the one that uses the doubled pawns.
wrong: d5 | Playable, but it lets White trade a doubled pawn.
success: The front c-pawn can't advance any more, and it is hard to protect.
\`\`\`

## Why champions love it

- **Flexible** — Black isn't committed to any one pawn structure
- **Sound** — extremely solid against 1.d4
- **Active** — clear plans for both sides; rarely boring
- **Deep** — every move matters; perfect for strong players

## A sample main line

\`\`\`chess
mode: animate
fen: rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1
moves: d4 Nf6 c4 e6 Nc3 Bb4 e3 O-O Bd3 d5 Nf3 c5
autoplay: true
caption: Black castles, strikes with ...d5 and ...c5. A model Nimzo middlegame.
\`\`\`

If you ever wondered how Karpov, Petrosian, and Kasparov built winning systems against 1.d4 — it usually started here.

\`\`\`quiz
question: What does Black often give up in the Nimzo?
option: A pawn
option: A bishop for a knight
option: The right to castle
answer: 2
explain: In return White gets doubled c-pawns, and Black plays against them.
\`\`\`
`,
          order: 11,
          difficulty: 4,
          estimatedMinutes: 25,
        },
      ],
    },
    {
      slug: 'attacking-play',
      title: 'Attacking the King',
      description: 'Sacrifices and pawn storms to hunt down the enemy king',
      level: 'advanced',
      order: 2,
      icon: 'Flame',
      lessons: [
        {
          slug: 'greek-gift',
          title: 'The Greek Gift Sacrifice',
          description: 'The classic Bxh7+ bishop sacrifice against a castled king',
          content: `
# The Greek Gift Sacrifice

**Bxh7+** gives up a bishop to drag the king out. It is the most famous attack against a castled king, and it works only if the details are right.

## Watch: how it works

This comes from the French Defence, after 6...O-O?

\`\`\`chess
mode: animate
fen: rnbq1rk1/pppn1ppp/4p3/3pP3/1b1P4/2NB1N2/PPP2PPP/R1BQK2R w KQ - 6 7
moves: Bxh7+! {Black's knight went to d7, so nothing guards h7 except the king.} Kxh7 Ng5+ {The knight comes with check. The bishop on c1 protects it.} Kg8 {Back home, into a mating attack. The braver Kg6 is met by Qg4.} Qh5 {Threatens mate on h7.} Re8 {Making room for the king. Giving up the queen on g5 lasts longer, but that is lost too.} Qxf7+ {Taking f7 first closes that door.} Kh8 Qh5+ Kg8 Qh7+ Kf8 Qh8+ Ke7 Qxg7# {The e5-pawn and the knight cover the last squares.}
caption: Bishop, knight, queen. The e5-pawn keeps defenders away from f6.
\`\`\`

## Try it: start the attack

\`\`\`chess
mode: interactive
fen: rnbq1rk1/pppn1ppp/4p3/3pP3/1b1P4/2NB1N2/PPP2PPP/R1BQK2R w KQ - 6 7
line: Bxh7+ Kxh7 Ng5+ Kg8 Qh5
goal: Play the first three moves of the attack
hint: Bishop, then knight, then queen.
success: Black has no good way to cover h7. The order matters: every move but the last is a check.
\`\`\`

## Try it: finish it

Black tried to run. Don't let the king out.

\`\`\`chess
mode: interactive
fen: rnbqr1k1/pppn1pp1/4p3/3pP1NQ/1b1P4/2N5/PPP2PPP/R1B1K2R w KQ - 3 10
line: Qxf7+ Kh8 Qh5+ Kg8 Qh7+ Kf8 Qh8+ Ke7 Qxg7#
goal: Mate in five
hint: Take f7 first. Then the queen comes back to the h-file.
wrong: Qh7+ | Strong as well, but the king gets more room. Take the pawn on f7 first.
success: The whole Greek Gift, from sacrifice to mate.
\`\`\`

## A different case: when it fails

The same position, but Black's knight is on f6.

\`\`\`chess
mode: animate
fen: rnbq1rk1/ppp2ppp/4pn2/3p4/1b1P4/2NB1N2/PPP2PPP/R1BQK2R w KQ - 6 6
moves: Bxh7+? {It looks the same.} Nxh7 {But the knight takes. No check follows, and the bishop is gone.}
caption: A knight on f6 guards h7 and h5. With it there, there is no gift.
\`\`\`

## The checklist

1. Your bishop reaches **h7**, and only the king guards it.
2. Your knight reaches **g5** with check, and something protects it there.
3. Your queen reaches **h5** (or g4).
4. Black has **no knight on f6** and no bishop that can come to f5 or g6.

\`\`\`quiz
question: Which single change most often makes the Greek Gift fail?
option: Black's pawn is on a6
option: Black has a knight on f6
option: White has not castled
answer: 2
explain: A knight on f6 takes back on h7 and keeps your queen away from h5. White castling or not makes little difference.
\`\`\`
`,
          order: 1,
          difficulty: 5,
          estimatedMinutes: 25,
        },
        {
          slug: 'pawn-storms',
          title: 'Pawn Storms',
          description: 'March your pawns at the enemy king to tear open lines',
          content: `
# Pawn Storms

When the kings castle on **opposite sides**, you can throw your pawns at the enemy king without uncovering your own. It is a race, and the first to open a file usually wins.

## Watch: the Sicilian Dragon

\`\`\`chess
mode: animate
fen: r2q1rk1/pp1bppbp/2np1np1/8/2BNP3/2N1BP2/PPPQ2PP/R3K2R w KQ - 6 10
moves: O-O-O {White castles long. Now the pawns on the right are free to go.} Rc8 {Black puts a rook on the open file, towards White's king.} Bb3 Ne5 h4 {The storm starts. The h-pawn wants to be traded for the pawn on g6.} Nc4 Bxc4 Rxc4 h5! {White gives up the pawn. The open file is worth more.} Nxh5 g4 {The knight is chased away with a gain of time.} Nf6 Bh6 {And the bishop that protects the king is traded off.}
caption: Every move has one aim: open the h-file and use it.
\`\`\`

## Try it: start the storm

\`\`\`chess
mode: interactive
fen: 2rq1rk1/pp1bppbp/3p1np1/4n3/3NP3/1BN1BP2/PPPQ2PP/2KR3R w - - 8 12
solution: h4
goal: Start with the right pawn
hint: Which pawn can attack the g6-pawn?
wrong: g4 | A useful move too, but the h-pawn is the one that opens the file for your rook.
success: The target is g6. When the h-pawn is traded there, your rook on h1 wakes up.
\`\`\`

## Try it: use the open file

The storm did its job. One defender is left.

\`\`\`chess
mode: interactive
fen: r2q1rk1/pp2pp1p/3p1npQ/3N4/4P3/5P2/PPP3P1/2KR3R w - - 0 1
line: Nxf6+ exf6 Qxh7#
goal: Mate in two
hint: What stops Qxh7 from being mate right now?
success: The knight on f6 was the last guard. That is why White traded pieces instead of saving them.
\`\`\`

## A different case: castled on the same side

If both kings are on the right, your storm uncovers **your own** king. Attack with pieces instead, or play in the centre.

## Before you start

1. Are the kings on opposite sides?
2. Can your opponent hit back in the **centre**? If so, close it first.
3. Count: who opens a file first?

\`\`\`quiz
question: What is the point of giving up a pawn in a storm?
option: To make the game more exciting
option: To open a file for your rook against the king
option: To win it back later
answer: 2
explain: A rook on an open file next to the king is worth far more than one pawn.
\`\`\`
`,
          order: 2,
          difficulty: 5,
          estimatedMinutes: 22,
        },
      ],
    },
    {
      slug: 'advanced-endgames',
      title: 'Advanced Endgames',
      description: 'The precise techniques that win (and draw) tricky endings',
      level: 'advanced',
      order: 3,
      icon: 'Castle',
      lessons: [
        {
          slug: 'lucena-position',
          title: 'The Lucena Position',
          description: 'The fundamental winning method in rook-and-pawn endgames',
          content: `
# The Lucena Position

Rook and pawn against rook. If your pawn is one step from queening and your king is **in front of it**, you win. You need one technique: *the bridge*.

## The problem

White's king stands in its own pawn's way. If it just steps out, Black's rook checks it again and again.

## Watch: building the bridge

\`\`\`chess
mode: animate
fen: 1K6/1P1k4/8/8/8/8/r7/2R5 w - - 0 1
moves: Rd1+ {First push the black king one file further away.} Ke7 Rd4! {The key move. The rook goes to the fourth rank and waits.} Ra1 Kc7 {Now the king comes out.} Rc1+ {The checks begin.} Kb6 Rb1+ Kc6 Rc1+ Kb5 {The king walks down towards its own rook.} Rb1+ Rb4! {The bridge. The rook blocks the last check, and the pawn can't be stopped.} Rxb4+ Kxb4 Kd7 b8=Q
caption: Rook to the fourth rank, king out, block the check.
\`\`\`

## Try it: build it on the other side

The same position, mirrored to the g-file.

\`\`\`chess
mode: interactive
fen: 6K1/4k1P1/8/8/8/8/7r/5R2 w - - 0 1
line: Re1+ Kd7 Re4 Rh1 Kf7 Rf1+ Kg6 Rg1+ Kf6 Rf1+ Kg5 Rg1+ Rg4
goal: Build the bridge
hint: Check, rook to the fourth rank, then walk the king down the board.
success: No more checks. The pawn queens next move.
\`\`\`

Other moves can win here too, but this way always works, so it is the one to learn.

## Now play it out

\`\`\`chess
mode: interactive
respond: true
target: promote
fen: 1K6/1P1k4/8/8/8/8/r7/2R5 w - - 0 1
hint: Rd1+, then Rd4, then Kc7.
caption: No help this time. The board defends with the rook.
\`\`\`

\`\`\`quiz
question: Why does the rook go to the fourth rank?
option: To attack the black king
option: To be close enough to block a check when the king comes down
option: To protect the pawn from behind
answer: 2
explain: The king walks towards the rook. When it arrives on the fifth rank, the rook steps between it and the checking rook.
\`\`\`
`,
          order: 1,
          difficulty: 5,
          estimatedMinutes: 25,
        },
        {
          slug: 'philidor-position',
          title: 'The Philidor Position',
          description: 'The fundamental drawing method when defending rook endgames',
          content: `
# The Philidor Position

You have a rook. Your opponent has a rook **and a pawn**. This is how you draw. Philidor wrote it down in 1777, and it still saves games every day.

## The setup

- Your king stands **in front** of the pawn.
- Your rook stands on the rank **the enemy king wants to enter**. If you are Black, that is your third rank, which is White's sixth.

## Watch: both halves of the defence

\`\`\`chess
mode: animate
flip: true
fen: 4k3/7R/r7/3KP3/8/8/8/8 w - - 0 1
moves: Rb7 {White can't get in. The rook on a6 guards the whole sixth rank.} Rg6 {So Black just waits along the rank.} Ra7 Rb6 {And waits.} e6 {The only way to make progress. Now White threatens to hide its king on d6.} Rb1! {At once, all the way down. The pawn has moved, so the king has lost its hiding place.} Kd6 Rd1+ {Checks from behind.} Ke5 Re1+ Kf6 Rf1+ {White never gets out of them.}
caption: First wait on the third rank. When the pawn moves there, go behind and check.
\`\`\`

## Try it: build the wall

\`\`\`chess
mode: interactive
flip: true
fen: 4k3/7R/8/3KP3/8/8/8/r7 b - - 0 1
solution: Ra6
goal: Set up Philidor's defence
hint: Which rank must White's king not reach?
success: White's king can't come forward, and neither side can change that without moving the pawn.
\`\`\`

## Try it: the pawn moves

\`\`\`chess
mode: interactive
flip: true
fen: 4k3/7R/r3P3/3K4/8/8/8/8 b - - 0 1
solution: Ra1 Ra2 Ra3
goal: White has just played e6. Switch to the second half.
hint: The rook has done its job on this rank. Where can it give checks from far away?
wrong: Rb6 | Holds here, but you would have to be careful. Checks from far away are the safe way.
wrong: Ra8 | Too passive. White plays Kd6 and your king is caught on the back rank.
success: The further away the rook is, the better its checks work.
\`\`\`

## Hold it yourself

\`\`\`chess
mode: interactive
respond: true
flip: true
target: hold 12
fen: 4k3/7R/r7/3KP3/8/8/8/8 b - - 0 1
hint: Move the rook along the sixth rank. When the pawn reaches e6, go to the first rank and check.
caption: Twelve moves. The board tries to win.
\`\`\`

\`\`\`quiz
question: When do you leave the third rank?
option: As soon as you can give a check
option: When the pawn steps onto that rank
option: Never
answer: 2
explain: While the pawn is behind that rank, the king could still hide in front of it from your checks. Once the pawn has moved up, there is nowhere to hide.
\`\`\`
`,
          order: 2,
          difficulty: 5,
          estimatedMinutes: 25,
        },
        {
          slug: 'bishop-knight-mate',
          title: 'Bishop & Knight Checkmate',
          description: 'The hardest basic mate — driving the king to the right corner',
          content: `# Bishop & Knight Checkmate

The **trickiest** of the basic mates. K + B + N vs K is forced — but you can only mate in **a corner the same color as your bishop**.

## The starting position

\`\`\`chess
mode: interactive
fen: 8/8/8/8/8/2N5/3BK3/7k w - - 0 1
caption: Your dark-squared bishop means you can ONLY mate in a dark corner (a1 or h8). Black's king is already near h1 — wrong corner. You must drive it across the board.
\`\`\`

## Your move — herd the king

The hardest part: getting the king from the wrong corner to the right one. The knight does most of the herding via a famous **W-shaped path**.

\`\`\`chess
mode: interactive
respond: true
target: mate
fen: 8/8/8/2k5/8/6N1/3BK3/8 w - - 0 1
caption: Your move: coordinate king, bishop and knight to herd the enemy king toward a DARK corner (a1 or h8). The knight zig-zags in a W to cover the squares the bishop can't. The board runs its king — squeeze it into the corner.
\`\`\`

## Watch the mate land

\`\`\`chess
mode: animate
fen: 6k1/8/6K1/5N2/7B/8/8/8 w - - 0 1
moves: Nh6+ Kh8 Bf6#
autoplay: true
caption: The finish in the correct (dark) corner: Nh6+ nudges the king to h8, then Bf6# — bishop, knight and king together seal every escape square.
\`\`\`

## Three rules to survive

1. **Bishop and king herd**; the knight closes the door
2. **Move all three pieces** — don't leave one behind
3. Watch the **50-move rule** — this mate can take 30+ moves

## Why bother learning it?

This is the mate of legends — the one that separates club players from real endgame artists. Even if you never play it, **practicing the coordination teaches you how three pieces work together**, which pays off in every game.`,
          order: 3,
          difficulty: 5,
          estimatedMinutes: 25,
        },
        {
          slug: 'wrong-bishop',
          title: 'The Wrong Bishop',
          description: 'When an extra bishop and a rook pawn still only draw',
          content: `
# The Wrong Bishop

An extra bishop **and** a pawn, and still only a draw. It happens when the pawn is on the edge of the board and the bishop has the wrong colour.

## The rule

A rook pawn (on the a- or h-file) queens in a **corner**. If your bishop can't control that corner, the enemy king sits in it and can't be driven out.

| Pawn | Queens on | You need |
|---|---|---|
| White a-pawn | a8, a light square | a light-squared bishop |
| White h-pawn | h8, a dark square | a dark-squared bishop |
| Black a-pawn | a1, a dark square | a dark-squared bishop |
| Black h-pawn | h1, a light square | a light-squared bishop |

## Try it: hold the corner

You are Black with a bare king. White has a light-squared bishop, and h8 is dark.

\`\`\`chess
mode: interactive
respond: true
flip: true
target: hold 12
fen: 7k/8/5K2/7P/4B3/8/8/8 b - - 0 1
hint: Just stay on h8, g8 and h7. If you have no move at all, that is stalemate.
caption: White is a bishop and a pawn ahead. Stay in the corner and nothing can happen.
\`\`\`

## A different case: the right bishop

Only the colour of the bishop has changed. Now you are White.

\`\`\`chess
mode: interactive
respond: true
target: promote
fen: 6k1/8/6K1/7P/8/4B3/8/8 w - - 0 1
hint: Cover h8 with the bishop, then push. Leave the king a move, so it isn't stalemate.
caption: This bishop controls h8, so the king can be pushed out of the corner.
\`\`\`

## Try it: run for the corner

You are Black, and you are losing everything else. Where is safety?

\`\`\`chess
mode: interactive
flip: true
fen: 8/8/5k2/8/4B2P/4K3/8/8 b - - 0 1
solution: Kg7
goal: Head for the drawing corner
hint: White's bishop is light-squared. Which corner can't it control?
success: From here the king reaches h8 or g8 and never has to leave.
\`\`\`

## Use it both ways

- **When you are ahead**, keep a pawn that isn't on the edge, or keep the right bishop.
- **When you are behind**, trade everything except their wrong bishop and rook pawn.

\`\`\`quiz
question: White has a king, a dark-squared bishop and an a-pawn. Black's king sits on a8. What is the result?
option: White wins, being a bishop and a pawn ahead
option: A draw, because the bishop can't control a8
option: Black wins
answer: 2
explain: a8 is a light square. A dark-squared bishop can never attack it, so the king can't be driven out.
\`\`\`
`,
          order: 4,
          difficulty: 5,
          estimatedMinutes: 20,
        },
      ],
    },
];
