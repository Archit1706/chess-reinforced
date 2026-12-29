/**
 * Standalone guides for questions people search for. Same Markdown as lessons
 * (```chess and ```quiz blocks), plus [links](/path). Not stored in the database.
 * `npm test` replays every board and checks every internal link.
 */
import type { Faq } from '@/lib/seo';

export interface Guide {
  slug: string;
  group: 'Start here' | 'Rules' | 'Openings' | 'Get better';
  /** The page's h1. */
  title: string;
  seoTitle: string;
  description: string;
  /** The direct answer, shown first and quoted by search and AI answers. */
  answer: string;
  content: string;
  faqs: Faq[];
  /** Slugs of guides to read next. */
  related: string[];
  published: string;
  updated: string;
}

const DATE = '2026-12-28';

const board = (lines: string) => '```chess\n' + lines.trim() + '\n```';
const quiz = (lines: string) => '```quiz\n' + lines.trim() + '\n```';

export const guides: Guide[] = [
  {
    slug: 'how-to-play-chess',
    group: 'Start here',
    title: 'How to play chess',
    seoTitle: 'How to Play Chess: Rules for Beginners',
    description: 'Learn how to play chess in about ten minutes: the setup, how each piece moves, check and checkmate, special moves, and your first game on a live board.',
    answer: 'Chess is a game for two players who take turns moving one piece at a time on a board of 64 squares. White moves first. You win by checkmate: attacking the enemy king so that it has no way to escape.',
    content: `
## 1. Set up the board

Turn the board so each player has a light square in the right-hand corner. Pieces go on the row nearest you: rooks in the corners, then knights, then bishops. The queen stands on her own color and the king takes the last square. Pawns fill the row in front.

${board(`caption: The starting position. White is at the bottom.`)}

There is a fuller walkthrough in [how to set up a chess board](/guides/how-to-set-up-a-chess-board).

## 2. Learn how the pieces move

| Piece | How it moves |
|---|---|
| Pawn | One square forward, or two from its starting square. Captures one square diagonally forward. |
| Knight | An L shape: two squares one way, one to the side. It jumps over other pieces. |
| Bishop | Any distance diagonally. |
| Rook | Any distance along a row or column. |
| Queen | Any distance in any straight line, including diagonals. |
| King | One square in any direction, but never onto an attacked square. |

You capture by moving onto a square that holds an enemy piece. Only knights can jump, so every other piece stops when something is in the way.

${board(`
mode: interactive
fen: 4k3/8/3p1p2/8/4N3/8/8/4K3 w - - 0 1
solution: Nxd6+ Nxf6+
goal: Capture a pawn with the knight
hint: Two squares forward, then one to the side.
success: That's the L shape. The knight takes the pawn and checks the king too.
caption: Drag the knight to a black pawn.
`)}

## 3. Check and checkmate

When a king is attacked, it is in **check**, and the player must deal with it at once. There are three ways: move the king, block the attack, or capture the attacker. If none of them is possible, it is **checkmate** and the game is over.

${board(`
mode: interactive
fen: 6k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1
solution: Rd8#
goal: Checkmate in one move
hint: Black's king is boxed in by its own pawns. Attack along the back row.
success: Checkmate. The king is attacked and has nowhere to go.
caption: White to move.
`)}

If a player has no legal move but is *not* in check, that is stalemate and the game is a draw. See [check, checkmate and stalemate](/guides/check-checkmate-stalemate) for the difference.

## 4. Three special moves

- **Castling:** the king moves two squares toward a rook, and the rook lands on the other side of it. It is the only move with two pieces. [Learn castling](/lessons/special-moves/castling).
- **En passant:** a pawn can capture an enemy pawn that has just advanced two squares and landed beside it. [Learn en passant](/lessons/special-moves/en-passant).
- **Promotion:** a pawn that reaches the far end becomes a queen, rook, bishop or knight. [Learn promotion](/lessons/special-moves/pawn-promotion).

## 5. Play your first moves

Start by moving a central pawn, bring out your knights and bishops, then castle. That alone will carry you through most beginner games. Try it here: the board plays back.

${board(`
mode: interactive
respond: true
caption: You are White. Try e4 or d4, then bring out a knight.
`)}

When you are ready for a whole game, [play the computer](/play) at its easiest level, or take the [free lessons](/lessons) from the beginning.
`,
    faqs: [
      { q: 'Is chess hard to learn?', a: 'The rules are not hard. Most people can learn how the pieces move in one sitting and play a full game the same day. Playing well takes longer, and that is the fun part.' },
      { q: 'Who moves first in chess?', a: 'White always moves first. After that the players take turns, one move each.' },
      { q: 'What is the goal of chess?', a: 'To checkmate the enemy king: attack it so that it cannot move away, the attack cannot be blocked, and the attacker cannot be captured.' },
      { q: 'How long does a chess game take?', a: 'It depends on the clock you choose. Bullet games last a couple of minutes, blitz about ten, rapid up to an hour, and classical tournament games several hours.' },
    ],
    related: ['how-to-set-up-a-chess-board', 'chess-pieces', 'chess-rules', 'best-chess-openings-for-beginners'],
    published: DATE,
    updated: DATE,
  },
  {
    slug: 'how-to-set-up-a-chess-board',
    group: 'Start here',
    title: 'How to set up a chess board',
    seoTitle: 'How to Set Up a Chess Board Correctly',
    description: 'Light square on the right, queen on her own color. Set up a chess board correctly in five steps, with a diagram and the mistakes people often make.',
    answer: 'Place the board with a light square in each player’s right-hand corner. On the row nearest you, put rooks in the corners, knights next to them, then bishops. The queen goes on the square of her own color and the king beside her. Fill the second row with pawns.',
    content: `
${board(`caption: The correct starting position, seen from White's side.`)}

## Step by step

1. Turn the board so the square in the bottom-right corner is **light**. This is true for both players.
2. Put the **rooks** in the corners.
3. Put the **knights** next to the rooks, then the **bishops** next to the knights.
4. Put the **queen** on her own color: the white queen on a light square, the black queen on a dark one. The **king** goes on the square that is left.
5. Fill the whole second row with your eight **pawns**.

When you finish, the two queens face each other on the same column, and so do the kings.

## Using square names

Columns are called files and run from **a** to **h**, starting at White's left. Rows are called ranks and run from **1** to **8**, starting at White's side. So the white queen starts on d1 and the white king on e1. Black's start on d8 and e8.

The [coordinates trainer](/coordinates) is a quick way to learn the squares by heart.

## Mistakes to check for

- **The board is turned sideways.** If your right-hand corner is dark, rotate the board a quarter turn.
- **King and queen are swapped.** Remember: queen on her own color.
- **Knights and bishops are swapped.** Knights stand beside the rooks.

${quiz(`
question: Which square does the black queen start on?
option: d8
option: e8
option: d1
answer: 1
explain: d8 is a dark square, and the black queen starts on her own color.
`)}

Pieces in place? Read [how to play chess](/guides/how-to-play-chess) next.
`,
    faqs: [
      { q: 'Which side does the queen go on?', a: 'The queen goes on her own color: the white queen on the light square d1, the black queen on the dark square d8. For White she stands to the left of the king; for Black, to the right.' },
      { q: 'Which way should the chess board face?', a: 'So that each player has a light square in the corner nearest their right hand.' },
      { q: 'How many pieces does each player have?', a: 'Sixteen: one king, one queen, two rooks, two bishops, two knights and eight pawns.' },
    ],
    related: ['how-to-play-chess', 'chess-pieces', 'chess-rules'],
    published: DATE,
    updated: DATE,
  },
  {
    slug: 'chess-pieces',
    group: 'Start here',
    title: 'Chess pieces: names, moves and values',
    seoTitle: 'Chess Pieces: Names, Moves and Values',
    description: 'The six chess pieces, how each one moves, what it is worth in points and how many you start with. Includes a clear table and boards to try them on.',
    answer: 'There are six kinds of chess piece: king, queen, rook, bishop, knight and pawn. Each player starts with 16. The usual values are pawn 1, knight 3, bishop 3, rook 5 and queen 9. The king has no value because losing him loses the game.',
    content: `
| Piece | Each side has | Value | Moves |
|---|---|---|---|
| King | 1 | Priceless | One square in any direction |
| Queen | 1 | 9 | Any distance, straight or diagonal |
| Rook | 2 | 5 | Any distance, straight |
| Bishop | 2 | 3 | Any distance, diagonal |
| Knight | 2 | 3 | L shape, jumps over pieces |
| Pawn | 8 | 1 | One square forward, two from the start, captures diagonally |

The points are a guide for trading. They don't count toward winning. A rook for a knight is usually a good deal, and a queen for a rook usually isn't.

## The queen: your strongest piece

The queen moves like a rook and a bishop combined. From the middle of an empty board she reaches 27 squares.

${board(`
mode: interactive
fen: 7k/8/8/8/3Q4/8/8/K7 b - - 0 1
solution: Kg8 Kh7
goal: Black is in check from the queen. Step to safety
hint: Leave the long diagonal without stepping onto another line of the queen.
success: Right. The queen covers a lot, but not that square.
flip: true
caption: You are Black.
`)}

## The knight: the only jumper

A knight always lands on a square of the opposite color from the one it left. In the center it can reach eight squares, in a corner only two, which is why people say a knight on the rim is dim.

${board(`
mode: interactive
fen: 4k3/8/8/8/8/8/8/N3K3 w - - 0 1
caption: Try the knight in the corner, then bring it to the center and compare.
`)}

## Rook, bishop and pawn

- **Rooks** like open files with no pawns in the way. [Rook lesson](/lessons/piece-movement/rook-movement).
- **Bishops** stay on one color all game, so having both of them is an advantage. [Bishop lesson](/lessons/piece-movement/bishop-movement).
- **Pawns** are the only piece that captures differently from how it moves, and the only one that can [promote](/lessons/special-moves/pawn-promotion). [Pawn lesson](/lessons/piece-movement/pawn-movement).

## When the numbers mislead

A knight on a strong central square can be worth more than a rook that is stuck in a corner. Bishops tend to grow stronger as the board empties, and a pawn one step from promotion is worth far more than one point. The lesson on [piece values and trading](/lessons/strategic-thinking/piece-values-and-trading) shows how to judge a trade.
`,
    faqs: [
      { q: 'What is the most powerful chess piece?', a: 'The queen. She combines the moves of a rook and a bishop and is worth about nine pawns.' },
      { q: 'Is the bishop or the knight better?', a: 'They are worth about the same. Bishops are usually better in open positions with play on both sides of the board; knights are better when pawns block the lines.' },
      { q: 'What is the castle piece called in chess?', a: 'It is called the rook. Castling is the name of a special move made with the king and a rook.' },
      { q: 'How many pieces are on a chess board?', a: 'Thirty-two at the start of the game: sixteen white and sixteen black.' },
    ],
    related: ['how-to-play-chess', 'chess-rules', 'chess-tactics'],
    published: DATE,
    updated: DATE,
  },
  {
    slug: 'chess-rules',
    group: 'Rules',
    title: 'Chess rules: quick answers',
    seoTitle: 'Chess Rules: Quick Answers to Common Questions',
    description: 'Can a king take a queen? Can pawns move backward? Can you castle out of check? Straight answers to the chess rules people argue about most.',
    answer: 'White moves first and players alternate, one move each. You may never leave your own king in check, you can’t pass a turn, and only knights jump. The game ends by checkmate, resignation, running out of time, or a draw.',
    content: `
Settle the argument first, then try the two boards below. If you are completely new, start with [how to play chess](/guides/how-to-play-chess).

## The king can capture, if the square is safe

A king takes pieces like any other piece, even a queen. The one limit: he can't capture something that is protected, because he would be moving into check.

${board(`
mode: interactive
fen: 4k3/8/8/8/8/8/4q3/4K3 w - - 0 1
solution: Kxe2
goal: Get out of check
hint: Is anything protecting the queen?
success: Nothing was guarding her, so the king simply takes.
caption: White is in check. What now?
`)}

## Castling has conditions

You can castle only if all of these are true:

- Neither the king nor that rook has moved before.
- There is nothing between them.
- The king is not in check, does not pass through an attacked square, and does not land on one.

The rook may be attacked, and it may pass over an attacked square. Only the king's path counts.

${board(`
mode: interactive
fen: 4k3/8/8/8/8/8/8/R3K2R w KQ - 0 1
solution: O-O O-O-O
goal: Castle on either side
hint: Move the king two squares toward a rook.
success: Castled. The rook jumps to the other side of the king.
caption: Drag the king two squares left or right.
`)}

## Over-the-board manners

In tournaments, **touch-move** applies: if you deliberately touch a piece, you must move it if you legally can, and if you touch an enemy piece you must capture it if you can. Say "I adjust" before straightening a piece. Casual players don't have to follow this, so agree before you start.
`,
    faqs: [
      { q: 'Can a pawn move backward?', a: 'No. Pawns only ever move forward. They are the only piece that can never go back.' },
      { q: 'Can a king take a queen?', a: 'Yes, if the queen is next to the king and no other enemy piece protects her.' },
      { q: 'Can a king check another king?', a: 'No. The two kings can never stand next to each other, because each would be moving into check.' },
      { q: 'Can you castle while in check?', a: 'No. You also can’t castle through check or into check. You may castle later in the game once the check is dealt with, provided the king and rook have not moved.' },
      { q: 'Can you have more than one queen?', a: 'Yes. Each pawn that reaches the far end can become a queen, even if your first queen is still on the board.' },
      { q: 'Can you skip a turn in chess?', a: 'No. You must move when it is your turn, even if every move makes your position worse. That situation is called zugzwang.' },
      { q: 'Do you have to say “check”?', a: 'No. It is polite in casual games, but the rules do not require it.' },
      { q: 'What happens if only the two kings are left?', a: 'The game is a draw at once, because neither side can give checkmate. The same goes for a king against a king and a single bishop or knight.' },
      { q: 'What is the 50-move rule?', a: 'A player can claim a draw if fifty moves in a row by each side pass with no capture and no pawn move. At seventy-five the game is drawn automatically.' },
      { q: 'What happens if a position repeats three times?', a: 'If the same position appears three times with the same player to move and the same possible moves, a player can claim a draw. After five times it is automatic.' },
    ],
    related: ['check-checkmate-stalemate', 'how-to-play-chess', 'chess-terms', 'chess-time-controls'],
    published: DATE,
    updated: DATE,
  },
  {
    slug: 'check-checkmate-stalemate',
    group: 'Rules',
    title: 'Check, checkmate and stalemate',
    seoTitle: 'Checkmate vs Stalemate vs Check',
    description: 'Check means the king is attacked. Checkmate means he can’t escape. Stalemate means no legal move without check, and it’s a draw. See each on a board.',
    answer: 'Check is an attack on the king that must be answered at once. Checkmate is a check with no answer, and it wins the game. Stalemate is when the player to move has no legal move but is not in check, and it is a draw.',
    content: `
| | King attacked? | Any legal move? | Result |
|---|---|---|---|
| Check | Yes | Yes | Play goes on |
| Checkmate | Yes | No | The attacker wins |
| Stalemate | No | No | Draw |

## Check: three ways out

Move the king, block the line, or capture the attacker. In this position nothing can block or capture, so the king has to step aside.

${board(`
mode: interactive
fen: 4k3/8/8/8/8/8/4R3/4K3 b - - 0 1
solution: Kd8 Kd7 Kf8 Kf7
goal: Get out of check
hint: The rook controls the whole e-file. Leave it.
success: Safe. The king is off the e-file.
flip: true
caption: You are Black, in check from the rook.
`)}

## Checkmate: no way out

${board(`
mode: interactive
fen: 7k/8/6K1/8/8/8/5Q2/8 w - - 0 1
solution: Qf8#
goal: Checkmate in one
hint: Check along the top row while your king guards g7 and h7.
success: Checkmate. Every escape square is covered.
caption: White to move and win.
`)}

## Stalemate: so close

Here the queen went to f7 instead. The black king is not attacked, but every square around him is. Black has nothing else to move, so the game is a draw.

${board(`
fen: 7k/5Q2/6K1/8/8/8/8/8 b - - 0 1
caption: Black to move. No check, no legal move: stalemate.
`)}

## How to avoid stalemate when you are winning

- Before each quiet move, ask: *does my opponent have a legal move left?*
- Give check when you can. A king in check can't be stalemated.
- If you are far ahead, leave your opponent a spare pawn move.

Practice the technique in [king and queen checkmate](/lessons/checkmate-patterns/queen-king-mate) and [two-rook checkmate](/lessons/checkmate-patterns/two-rook-mate), then try some [mate in 1 puzzles](/puzzles/mate-in-1).
`,
    faqs: [
      { q: 'Is stalemate a win or a draw?', a: 'A draw. It does not matter how many more pieces one side has.' },
      { q: 'Why is stalemate not a win?', a: 'Because the king was never caught. Checkmate requires the king to be under attack. The rule also gives the losing side something to play for, so the winning side must finish carefully.' },
      { q: 'Can you checkmate with only a king?', a: 'No. A lone king can never give check, so it can’t give checkmate either.' },
      { q: 'What does “mate in 2” mean?', a: 'The side to move can force checkmate on its second move, whatever the opponent does in between.' },
    ],
    related: ['fastest-checkmates', 'chess-rules', 'how-to-play-chess'],
    published: DATE,
    updated: DATE,
  },
  {
    slug: 'chess-time-controls',
    group: 'Rules',
    title: 'Chess time controls: bullet, blitz, rapid, classical',
    seoTitle: 'Chess Time Controls: Bullet, Blitz, Rapid',
    description: 'What 3+2, 10+0 and 15+10 mean, how bullet, blitz, rapid and classical chess differ, and which time control helps beginners improve fastest.',
    answer: 'A time control says how long each player gets. In “10+5”, each side starts with 10 minutes and gains 5 seconds after every move. Bullet is under 3 minutes a side, blitz roughly 3 to 10, rapid more than 10 and under 60, and classical 60 minutes or more.',
    content: `
| Name | Typical games | Good for |
|---|---|---|
| Bullet | 1+0, 2+1 | Fun, and fast hands |
| Blitz | 3+0, 3+2, 5+0 | Trying openings |
| Rapid | 10+0, 15+10, 30+0 | Learning and improving |
| Classical | 60+30, 90+30 | Serious tournament play |

Exact limits vary. The international federation (FIDE) counts ten minutes or less as blitz, while the large chess sites each draw the lines a little differently, usually counting some of the increment as well.

## What the plus sign means

The number after the plus is the **increment**: seconds added to your clock after each move you make. With 3+2, a player who moves in under two seconds actually gains time. Games without increment, such as 5+0, often end in a scramble.

## What happens when time runs out

If your clock reaches zero you lose, with one exception. If your opponent has too few pieces to ever checkmate you, such as a lone king, the game is a draw.

## Which should you play?

If you want to improve, play **rapid**, 15+10 if you have the time. You need time to check whether a move loses a piece, and that habit is what separates beginners from everyone above them. Blitz is fine for fun, but it mostly repeats what you already know.

You can also [play the computer](/play) here with no clock at all.
`,
    faqs: [
      { q: 'What does 10+0 mean in chess?', a: 'Each player has ten minutes for the whole game and no time is added per move.' },
      { q: 'Is 10 minutes blitz or rapid?', a: 'It depends who you ask. FIDE counts ten minutes a side as blitz. Several online sites list 10+0 under rapid.' },
      { q: 'What is the best time control for beginners?', a: 'Rapid, such as 15+10. It leaves enough time to look for threats on every move and still finishes in under an hour.' },
    ],
    related: ['chess-ratings', 'how-to-get-better-at-chess', 'chess-rules'],
    published: DATE,
    updated: DATE,
  },
  {
    slug: 'best-chess-openings-for-beginners',
    group: 'Openings',
    title: 'Best chess openings for beginners (White)',
    seoTitle: 'Best Chess Openings for Beginners as White',
    description: 'Five openings for White that are easy to learn and good for life: the Italian, London, Vienna, Scotch and Queen’s Gambit. Play through each on a board.',
    answer: 'The Italian Game (1.e4 e5 2.Nf3 Nc6 3.Bc4) is the best first opening for most beginners, because every move develops a piece toward the center. If you prefer the same calm setup every game, choose the London System instead.',
    content: `
Pick **one** from this list and play it for a few months. Knowing the ideas of one opening helps more than knowing the names of ten.

## 1. Italian Game: the best place to start

${board(`
moves: e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d3
caption: The Italian Game. Knight and bishop come out, then White prepares to castle.
`)}

White takes the center, develops quickly and points a bishop at f7, the weakest square in Black's camp. The games teach you attacking chess. [Full Italian Game lesson](/lessons/popular-openings/italian-game).

## 2. London System: one setup for everything

${board(`
moves: d4 d5 Bf4 Nf6 e3 c5 c3 Nc6 Nd2 e6 Ngf3
caption: The London System. The dark-squared bishop comes out before e3 shuts it in.
`)}

You can play nearly the same moves against anything, so there is little to memorize. The games are slower and more strategic. [Full London System lesson](/lessons/popular-openings/london-system).

## 3. Vienna Game: sharp but simple

${board(`
moves: e4 e5 Nc3 Nf6 f4 d5 fxe5 Nxe4
caption: The Vienna Gambit. White strikes with f4 on move three.
`)}

White delays the knight on g1 so the f-pawn can advance. If Black takes on f4, e5 chases the knight home.

## 4. Scotch Game: open the center now

${board(`
moves: e4 e5 Nf3 Nc6 d4 exd4 Nxd4 Nf6 Nxc6 bxc6
caption: The Scotch Game. White trades pawns in the center on move three.
`)}

It gives open lines and easy development for both sides, and avoids a lot of the theory in the Italian and Spanish.

## 5. Queen's Gambit: a classic for life

${board(`
moves: d4 d5 c4 e6 Nc3 Nf6 Bg5 Be7 e3
caption: The Queen's Gambit Declined. White presses on d5.
`)}

It isn't really a gambit, since Black can't hold the extra pawn comfortably. [Full Queen's Gambit lesson](/lessons/popular-openings/queens-gambit).

## Four rules that matter more than any opening

1. Put a pawn in the center.
2. Bring out knights and bishops before the queen.
3. Don't move the same piece twice without a reason.
4. Castle early.

These are explained in [opening principles](/lessons/opening-principles/center-control). Playing Black? See [the best openings for Black](/guides/best-chess-openings-for-black).
`,
    faqs: [
      { q: 'What is the best first move in chess?', a: '1.e4 and 1.d4 are the two most popular, and both are excellent. 1.e4 tends to give open, tactical games that suit beginners.' },
      { q: 'What is the easiest chess opening to learn?', a: 'The London System. White uses almost the same setup whatever Black plays, so there are very few moves to remember.' },
      { q: 'How many openings should a beginner know?', a: 'Three is enough: one as White, one as Black against 1.e4 and one as Black against 1.d4.' },
      { q: 'Should beginners memorize openings?', a: 'Learn the first four or five moves and the reason for each. Longer lines rarely appear in beginner games, because someone leaves the book early.' },
    ],
    related: ['best-chess-openings-for-black', 'fastest-checkmates', 'how-to-get-better-at-chess'],
    published: DATE,
    updated: DATE,
  },
  {
    slug: 'best-chess-openings-for-black',
    group: 'Openings',
    title: 'Best chess openings for Black',
    seoTitle: 'Best Chess Openings for Black (Beginners)',
    description: 'What to play as Black against 1.e4 and 1.d4: the Caro-Kann, 1...e5, French, Sicilian, Queen’s Gambit Declined, Slav and King’s Indian, on live boards.',
    answer: 'Against 1.e4, the Caro-Kann (1...c6) is a solid first choice, and 1...e5 is the most natural one. Against 1.d4, answer 1...d5 and play the Queen’s Gambit Declined. Together they give a beginner a complete set of openings as Black.',
    content: `
As Black you need two answers: one for 1.e4 and one for 1.d4. Choose one from each half.

## Against 1.e4

### Caro-Kann: solid and hard to attack

${board(`
flip: true
moves: e4 c6 d4 d5 Nc3 dxe4 Nxe4 Bf5 Ng3 Bg6
caption: Black challenges the center and gets the light-squared bishop out.
`)}

Black's structure stays healthy and the king is rarely in danger. [Full Caro-Kann lesson](/lessons/popular-openings/caro-kann).

### 1...e5: the natural reply

${board(`
flip: true
moves: e4 e5 Nf3 Nc6 Bc4 Bc5 O-O Nf6 d3 d6
caption: Black mirrors White's development and castles next.
`)}

You learn open positions and tactics. Know how to stop [Scholar's mate](/lessons/checkmate-patterns/scholars-mate) first, because you will see it.

### French Defense: counterattack

${board(`
flip: true
moves: e4 e6 d4 d5 e5 c5 c3 Nc6 Nf3 Qb6
caption: Black lets White advance, then attacks the d4-pawn from every side.
`)}

The plan is always clear: hit the base of White's pawn chain with ...c5. The price is a passive bishop on c8. [Full French Defense lesson](/lessons/popular-openings/french-defense).

### Sicilian Defense: play for a win

${board(`
flip: true
moves: e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6
caption: The Najdorf, one of the sharpest lines of the Sicilian.
`)}

It is the most popular reply among strong players, and also the one with the most to learn. [Full Sicilian lesson](/lessons/popular-openings/sicilian-defense).

## Against 1.d4

### Queen's Gambit Declined: dependable

${board(`
flip: true
moves: d4 d5 c4 e6 Nc3 Nf6 Bg5 Be7 e3 O-O
caption: Black holds the center and castles quickly.
`)}

### Slav Defense: the same strength, a freer bishop

${board(`
flip: true
moves: d4 d5 c4 c6 Nf3 Nf6 Nc3 dxc4 a4 Bf5
caption: The c-pawn supports d5, so the bishop can leave c8 before ...e6.
`)}

It pairs well with the Caro-Kann, since both begin with ...c6 and ...d5.

### King's Indian Defense: for attackers

${board(`
flip: true
moves: d4 Nf6 c4 g6 Nc3 Bg7 e4 d6 Nf3 O-O
caption: Black gives White the center for now and plans ...e5.
`)}

[Full King's Indian lesson](/lessons/popular-openings/kings-indian-defense).

Now learn a matching [opening for White](/guides/best-chess-openings-for-beginners).
`,
    faqs: [
      { q: 'What is the best opening for Black against e4?', a: 'There is no single best one. The Caro-Kann is a good solid choice for beginners, 1...e5 teaches the most, and the Sicilian is the most popular at master level.' },
      { q: 'What is the easiest opening for Black?', a: 'The Caro-Kann and the Slav make an easy pair. Both start with ...c6 and ...d5, so the structures and plans feel alike.' },
      { q: 'What should Black play against the London System?', a: 'A simple plan is ...d5, ...Nf6 and an early ...c5, often followed by ...Qb6 to attack the b2-pawn the bishop left behind.' },
    ],
    related: ['best-chess-openings-for-beginners', 'fastest-checkmates', 'how-to-get-better-at-chess'],
    published: DATE,
    updated: DATE,
  },
  {
    slug: 'fastest-checkmates',
    group: 'Openings',
    title: 'The fastest checkmates in chess',
    seoTitle: 'Fastest Checkmate: Win in 2, 4 or 7 Moves',
    description: 'Fool’s mate wins in 2 moves, Scholar’s mate in 4 and Légal’s mate in 7. Play each one on a board and learn how to stop it happening to you.',
    answer: 'The fastest possible checkmate is Fool’s mate, where Black wins on move 2 after 1.f3 e5 2.g4 Qh4#. The quickest one you will really see is Scholar’s mate, which wins on move 4 with the queen on f7.',
    content: `
## Fool's mate: 2 moves

${board(`
moves: f3 e5 g4 Qh4#
caption: 1.f3 e5 2.g4 Qh4 is checkmate. White opened the diagonal to the king.
`)}

It needs White to play two bad moves in a row, so you can't force it. The lesson is real, though: **don't move your f- and g-pawns early.** Now give it yourself.

${board(`
mode: interactive
flip: true
fen: rnbqkbnr/pppp1ppp/8/4p3/6P1/5P2/PPPPP2P/RNBQKBNR b KQkq - 0 2
solution: Qh4#
goal: Checkmate in one as Black
hint: The diagonal from h4 to e1 is wide open.
success: Fool's mate. Nothing can block on g3 or f2.
caption: Black to move.
`)}

## Scholar's mate: 4 moves

${board(`
moves: e4 e5 Bc4 Nc6 Qh5 Nf6 Qxf7#
caption: Queen and bishop both aim at f7, which only the king protects.
`)}

It works against people who haven't seen it. To stop it, defend f7 and h5–e5 at the same time:

${board(`
mode: interactive
flip: true
fen: r1bqkbnr/pppp1ppp/2n5/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR b KQkq - 3 3
solution: g6 Qe7 Qf6
goal: Stop the checkmate on f7
hint: Block the queen's path to f7, or add a defender.
success: Mate stopped. With ...g6 you also gain time by attacking the queen.
caption: Black to move. White threatens Qxf7 mate.
`)}

After 3...g6 4.Qf3 Nf6 Black is comfortable, and White's queen has moved twice for nothing. More in the [Scholar's mate lesson](/lessons/checkmate-patterns/scholars-mate).

## Légal's mate: 7 moves

${board(`
moves: e4 e5 Nf3 d6 Bc4 Bg4 Nc3 g6 Nxe5 Bxd1 Bxf7+ Ke7 Nd5#
caption: White lets the queen go and mates with three minor pieces.
`)}

Black's mistake is taking the queen. The bishop on g4 looked like it was pinning the knight, but the pin only works if losing the queen actually hurts.

## Should you play for a quick mate?

Try it once or twice for fun. Against anyone who defends, bringing the queen out early costs you time, as [this lesson](/lessons/opening-principles/queen-too-early) shows. You will win more games with [sound openings](/guides/best-chess-openings-for-beginners) and [mate in 1 puzzles](/puzzles/mate-in-1).
`,
    faqs: [
      { q: 'What is the fastest checkmate in chess?', a: 'Fool’s mate: 1.f3 e5 2.g4 Qh4#. Black delivers it on the second move.' },
      { q: 'How do you win chess in 4 moves?', a: 'With Scholar’s mate: 1.e4 e5 2.Bc4 Nc6 3.Qh5 Nf6 4.Qxf7#. It only works if Black doesn’t defend f7.' },
      { q: 'How do you stop the 4-move checkmate?', a: 'Defend f7 when the queen and bishop aim at it. After 3.Qh5, play 3...g6 to block and attack the queen, then meet 4.Qf3 with 4...Nf6.' },
      { q: 'Can White win in 3 moves?', a: 'Yes, but only if Black cooperates, for example 1.e4 f6 2.d4 g5 3.Qh5#.' },
    ],
    related: ['check-checkmate-stalemate', 'best-chess-openings-for-beginners', 'chess-tactics'],
    published: DATE,
    updated: DATE,
  },
  {
    slug: 'how-to-get-better-at-chess',
    group: 'Get better',
    title: 'How to get better at chess',
    seoTitle: 'How to Get Better at Chess: A Simple Plan',
    description: 'Stop losing pieces, solve puzzles daily, play slower games and review your losses. A simple weekly chess training plan for beginners, all of it free.',
    answer: 'Play slow games, solve tactics puzzles every day, and review every loss to find the first serious mistake. Until you stop giving pieces away for free, almost nothing else matters.',
    content: `
## 1. Stop giving pieces away

Most beginner games are decided by a piece left where it can be taken. Before every move, ask three questions:

1. What does my opponent's last move threaten?
2. If I play this, can they take something for free?
3. Is there a check or capture I haven't looked at?

It takes ten seconds. Do it every move and you will win more games this week.

${board(`
mode: interactive
fen: rn1qkb1r/ppp2ppp/3p4/4P3/4n1b1/2N2N2/PPP2PPP/R1BQKB1R w KQkq - 0 6
solution: Nxe4
goal: Black just took a pawn on e4. Take what's free
hint: Which of your pieces attacks e4?
success: A whole knight for a pawn. Always check what can be captured.
caption: White to move.
`)}

## 2. Solve puzzles every day

Ten careful puzzles beat fifty guesses. Work out the whole line before you touch a piece. Start with [mate in 1](/puzzles/mate-in-1), then [mate in 2](/puzzles/mate-in-2) and [forks](/puzzles/fork). The ones you miss come back in the [puzzle trainer's](/puzzles) Review tab until you get them right.

## 3. Play slower

Choose games of at least 15 minutes a side. In blitz you play your habits; in slow games you build better ones. See [time controls](/guides/chess-time-controls).

## 4. Review your losses

After a loss, find the **first** move where the game turned, before you look at the engine. Then check. [Play the computer](/play) here and the review marks every mistake, then hands your own blunders back to you as puzzles.

## 5. Learn a little opening, a little endgame

- One [opening for White](/guides/best-chess-openings-for-beginners) and two [for Black](/guides/best-chess-openings-for-black).
- Two basic checkmates: [king and queen](/lessons/checkmate-patterns/queen-king-mate) and [two rooks](/lessons/checkmate-patterns/two-rook-mate).
- One endgame idea: [the opposition](/lessons/endgame-basics/the-opposition).

## A week that works

| Day | What to do | Time |
|---|---|---|
| Every day | 10 puzzles | 15 min |
| Three days | One slow game, then review it | 45 min |
| Two days | One [lesson](/lessons) | 15 min |
| One day | Replay a [famous game](/study) | 15 min |

If you only have fifteen minutes a day, do the puzzles.
`,
    faqs: [
      { q: 'How long does it take to get good at chess?', a: 'It varies a lot. With regular practice, many beginners stop losing pieces for free within a few months, and that alone makes the biggest difference. Steady short sessions work better than rare long ones.' },
      { q: 'Do chess puzzles make you better?', a: 'Yes, if you calculate before you move. Puzzles train you to see patterns such as forks, pins and mating nets, and those decide most games below expert level.' },
      { q: 'Should I study openings as a beginner?', a: 'Only a little. Learn the first few moves of one opening and the reasons for them. Tactics and not losing pieces matter far more.' },
      { q: 'Am I too old to learn chess?', a: 'No. Adults can start at any age and improve. The rules take an afternoon, and the training is the same.' },
    ],
    related: ['chess-tactics', 'chess-ratings', 'best-chess-openings-for-beginners'],
    published: DATE,
    updated: DATE,
  },
  {
    slug: 'chess-tactics',
    group: 'Get better',
    title: 'Chess tactics: the patterns that win games',
    seoTitle: 'Chess Tactics for Beginners: Key Patterns',
    description: 'Forks, pins, skewers, discovered attacks and more: the chess tactics that decide beginner games, each explained in a line and playable on a board.',
    answer: 'A tactic is a short forcing sequence that wins material or gives checkmate. The ones to learn first are the fork, the pin, the skewer and the discovered attack, along with the back rank mate.',
    content: `
Look for tactics whenever a king is exposed, a piece is undefended, or two valuable pieces stand on the same line.

## Fork: one piece, two targets

${board(`
mode: interactive
fen: r3k3/8/8/3N4/8/8/8/4K3 w - - 0 1
solution: Nc7+
goal: Fork the king and rook
hint: Find the knight move that gives check and attacks a8.
success: The king has to move, and the rook falls.
caption: White to move.
`)}

[Fork lesson](/lessons/basic-tactics/forks) · [Fork puzzles](/puzzles/fork)

## Pin: a piece that can't move

${board(`
mode: interactive
fen: 4k3/8/2n5/8/8/8/8/4KB2 w - - 0 1
solution: Bb5
goal: Pin the knight to the king
hint: Put the bishop on the same diagonal as the knight and the king.
success: The knight can't legally move. Now you can attack it again.
caption: White to move.
`)}

[Pin lesson](/lessons/basic-tactics/pins) · [Pin puzzles](/puzzles/pin)

## Skewer: the valuable piece is in front

${board(`
mode: interactive
fen: 6q1/8/8/3k4/8/8/8/1B2K3 w - - 0 1
solution: Ba2+
goal: Skewer the king and queen
hint: King and queen share a diagonal. Get on it.
success: The king steps aside and you take the queen.
caption: White to move.
`)}

[Skewer lesson](/lessons/basic-tactics/skewers) · [Skewer puzzles](/puzzles/skewer)

## Discovered attack: move one, attack with another

${board(`
mode: interactive
fen: 4k3/8/1q6/8/8/4N3/8/4R2K w - - 0 1
solution: Nd5+ Nc4+
goal: Uncover a check and win the queen
hint: Any knight move opens the rook's file. Which squares also hit b6?
success: Black must answer the check, so the queen is lost.
caption: White to move.
`)}

[Discovered attack lesson](/lessons/basic-tactics/discovered-attacks) · [Discovered attack puzzles](/puzzles/discovered-attack)

## The rest of the toolbox

| Tactic | The idea |
|---|---|
| [Double attack](/lessons/basic-tactics/double-attack) | Two threats in one move |
| [Removing the defender](/lessons/basic-tactics/removing-the-defender) | Take the piece that guards everything |
| [Deflection and decoy](/lessons/basic-tactics/deflection-decoy) | Drag a piece away, or onto a bad square |
| [Back rank mate](/lessons/checkmate-patterns/back-rank-mate) | The king is trapped behind his own pawns |
| [Zwischenzug](/lessons/advanced-tactics/zwischenzug) | A stronger threat before you recapture |
| [Interference](/lessons/advanced-tactics/interference) | Block the line between defender and target |

## How to find tactics in your own games

Look at **checks, captures and threats**, in that order, for both sides, on every move. Forcing moves leave your opponent few replies, which makes them easier to calculate.
`,
    faqs: [
      { q: 'What is the difference between tactics and strategy?', a: 'Tactics are short, forcing sequences with a concrete gain. Strategy is long-term planning, such as improving your pieces or your pawn structure.' },
      { q: 'What is the most common chess tactic?', a: 'The fork is among the most common, especially with knights and pawns. It is the best one to learn first.' },
      { q: 'What is the difference between a pin and a skewer?', a: 'In a pin, the less valuable piece is in front and can’t move without exposing the one behind. In a skewer, the more valuable piece is in front and has to move.' },
    ],
    related: ['how-to-get-better-at-chess', 'fastest-checkmates', 'chess-terms'],
    published: DATE,
    updated: DATE,
  },
  {
    slug: 'chess-ratings',
    group: 'Get better',
    title: 'Chess ratings explained',
    seoTitle: 'Chess Ratings: What Is a Good Elo?',
    description: 'What Elo means, how your chess rating goes up and down, what counts as a good rating, the ratings needed for master titles, and why sites disagree.',
    answer: 'A chess rating is a number that estimates your strength from your results. Beating someone higher gains you more points than beating someone lower. There is no official “good” rating, but around 1500 you beat most casual players, and 2000 is an expert.',
    content: `
## What the numbers roughly mean

| Rating | Level |
|---|---|
| Under 800 | Learning the game |
| 800 to 1200 | Beginner: knows the rules, still loses pieces |
| 1200 to 1600 | Intermediate: sees basic tactics |
| 1600 to 2000 | Strong club player |
| 2000 to 2200 | Expert |
| 2200 and up | Master level |

These are loose bands. Ratings only compare players **in the same pool**, so a 1500 on one site is not a 1500 on another, or in tournaments.

## How Elo works

The system is named after Arpad Elo, a physics professor. The gap between two ratings predicts the score. With equal ratings, each side expects half the points. With a 200-point gap, the stronger player expects about 76%, and with 400 points about 91%.

If you do better than expected your rating rises, and if you do worse it falls. That is why a draw against a much stronger player can gain you points.

## Titles

International titles come from FIDE, the world chess federation. The main ones need these ratings:

| Title | Rating needed |
|---|---|
| Candidate Master (CM) | 2200 |
| FIDE Master (FM) | 2300 |
| International Master (IM) | 2400, plus norms |
| Grandmaster (GM) | 2500, plus norms |

A norm is a very strong result in a qualifying tournament. Magnus Carlsen reached 2882 in 2014, the highest classical rating on record.

## Raising yours

Ratings follow skill with a delay, so watch your mistakes and not the number. The plan in [how to get better at chess](/guides/how-to-get-better-at-chess) is a good start. The ratings shown on this site are only estimates to match you with puzzles and opponents.
`,
    faqs: [
      { q: 'What is a good chess rating for a beginner?', a: 'Anywhere from 400 to 1000 is normal when you start online. Reaching 1000 usually means you have stopped giving pieces away on most moves.' },
      { q: 'What does Elo stand for?', a: 'It isn’t an abbreviation. It is the surname of Arpad Elo, who designed the rating system.' },
      { q: 'Why is my rating different on each site?', a: 'Each site has its own players, starting number and formula. A rating only means something compared with others in the same pool.' },
      { q: 'What rating do you need to be a grandmaster?', a: 'A FIDE rating of 2500 at some point, plus the required grandmaster norms from strong tournaments.' },
    ],
    related: ['how-to-get-better-at-chess', 'chess-time-controls', 'chess-tactics'],
    published: DATE,
    updated: DATE,
  },
  {
    slug: 'chess-terms',
    group: 'Get better',
    title: 'Chess terms and what they mean',
    seoTitle: 'Chess Terms: A Glossary in Plain English',
    description: 'What do zugzwang, fianchetto, en prise and zwischenzug mean? More than fifty terms explained in plain English, with links to lessons on the big ones.',
    answer: 'Chess has its own vocabulary, much of it borrowed from French, German and Italian. This glossary explains more than fifty terms you will hear, one or two sentences each.',
    content: `
## The board and the pieces

- **File**: a column of squares, named a to h.
- **Rank**: a row of squares, numbered 1 to 8 from White's side.
- **Diagonal**: a slanting line of squares of one color. Bishops live on them.
- **Kingside**: the half of the board where the kings start, files e to h.
- **Queenside**: the other half, files a to d.
- **Minor piece**: a knight or a bishop.
- **Major piece**: a rook or a queen.
- **Material**: the total value of a player's pieces. "Up material" means having more.
- **The exchange**: a rook for a minor piece. Winning the exchange means you got the rook.
- **Notation**: the written record of moves, such as Nf3. [Learn to read it](/lessons/chess-notation/algebraic-notation).

## Rules and results

- **Check**: an attack on the king.
- **Checkmate**: a check that can't be answered. It ends the game.
- **Stalemate**: the player to move has no legal move and isn't in check. It is a draw.
- **Castling**: a king and rook move together. [How to castle](/lessons/special-moves/castling).
- **En passant**: capturing a pawn that has just moved two squares past yours. [See it](/lessons/special-moves/en-passant).
- **Promotion**: a pawn reaches the last rank and becomes another piece.
- **Underpromotion**: promoting to something other than a queen.
- **Perpetual check**: an endless series of checks, which leads to a draw.
- **Resign**: to give up the game before checkmate.
- **Touch-move**: the tournament rule that a touched piece must be moved.

## Tactics

- **Fork**: one piece attacks two or more at once. [Lesson](/lessons/basic-tactics/forks).
- **Pin**: a piece can't move without exposing a better one behind it. [Lesson](/lessons/basic-tactics/pins).
- **Skewer**: like a pin, but the better piece is in front. [Lesson](/lessons/basic-tactics/skewers).
- **Discovered attack**: moving one piece uncovers an attack by another.
- **Double check**: two pieces give check at once. Only a king move answers it.
- **Sacrifice**: giving up material on purpose for something better.
- **Combination**: a forced sequence, usually with a sacrifice, that wins something.
- **Zwischenzug**: an in-between move played before the expected one. [Lesson](/lessons/advanced-tactics/zwischenzug).
- **Desperado**: a doomed piece that takes what it can before it is lost.
- **En prise**: able to be captured for free. French for "in a position to be taken".
- **Hanging**: undefended and under attack.
- **Smothered mate**: a knight mates a king boxed in by his own pieces.
- **Back rank mate**: a rook or queen mates a king trapped behind his pawns.

## Strategy and openings

- **Opening**: the first phase of the game, when pieces come out.
- **Development**: bringing pieces off their starting squares.
- **Tempo**: one move's worth of time. To win a tempo is to gain a move.
- **Initiative**: being the side that makes the threats.
- **Gambit**: an opening that offers material, usually a pawn, for quick play.
- **Fianchetto**: placing a bishop on b2, g2, b7 or g7. Italian, from "little flank".
- **Outpost**: a protected square that enemy pawns can't attack. [Lesson](/lessons/middlegame-strategy/outposts).
- **Open file**: a file with no pawns on it, good for rooks.
- **Passed pawn**: a pawn with no enemy pawn ahead of it on its own or neighbouring files.
- **Doubled pawns**: two pawns of one color on the same file.
- **Isolated pawn**: a pawn with no friendly pawn on either neighbouring file.
- **Pawn structure**: the overall shape of the pawns, which decides many plans.
- **Prophylaxis**: stopping an opponent's plan before it starts.

## Endgames and assessment

- **Endgame**: the last phase, with few pieces left and active kings.
- **Zugzwang**: having to move when every move makes things worse.
- **Opposition**: kings facing each other with one square between. Whoever must move gives way. [Lesson](/lessons/endgame-basics/the-opposition).
- **Blunder**: a serious mistake, written with two question marks.
- **Compensation**: what you get in return for lost material, such as an attack.
`,
    faqs: [
      { q: 'What does zugzwang mean?', a: 'It is German for “compulsion to move”. A player in zugzwang would be fine if they could pass, but every legal move makes their position worse.' },
      { q: 'What does fianchetto mean?', a: 'Developing a bishop to b2, g2, b7 or g7, on the long diagonal, after moving the knight’s pawn one square.' },
      { q: 'What do ! and ?? mean in chess notation?', a: '! marks a good move and !! a brilliant one. ? marks a mistake and ?? a blunder. !? is an interesting move and ?! a doubtful one.' },
    ],
    related: ['chess-rules', 'chess-tactics', 'how-to-play-chess'],
    published: DATE,
    updated: DATE,
  },
];
