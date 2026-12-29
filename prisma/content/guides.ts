/**
 * Standalone guides for questions people search for. Same Markdown as lessons
 * (```chess and ```quiz blocks), plus [links](/path). Not stored in the database.
 * `npm test` replays every board and checks every internal link.
 */
import type { Faq } from '@/lib/seo';

export interface Guide {
  slug: string;
  group: 'Start here' | 'Rules' | 'Openings' | 'Get better' | 'About chess';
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

Someone with you? [Play each other on one device](/two-player) with any of these times: the clock presses itself after each move. Or [play the computer](/play) with no clock at all.
`,
    faqs: [
      { q: 'What does 10+0 mean in chess?', a: 'Each player has ten minutes for the whole game and no time is added per move.' },
      { q: 'Is 10 minutes blitz or rapid?', a: 'It depends who you ask. FIDE counts ten minutes a side as blitz. Several online sites list 10+0 under rapid.' },
      { q: 'What is the best time control for beginners?', a: 'Rapid, such as 15+10. It leaves enough time to look for threats on every move and still finishes in under an hour.' },
    ],
    related: ['chess-ratings', 'how-to-get-better-at-chess', 'chess-rules'],
    published: DATE,
    updated: '2026-12-29',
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

White takes the center, develops quickly and points a bishop at f7, the weakest square in Black's camp. The games teach you attacking chess. [Full Italian Game lesson](/lessons/popular-openings/italian-game) or [drill the moves](/openings/italian-game).

## 2. London System: one setup for everything

${board(`
moves: d4 d5 Bf4 Nf6 e3 c5 c3 Nc6 Nd2 e6 Ngf3
caption: The London System. The dark-squared bishop comes out before e3 shuts it in.
`)}

You can play nearly the same moves against anything, so there is little to memorize. The games are slower and more strategic. [Full London System lesson](/lessons/popular-openings/london-system) or [drill the moves](/openings/london-system).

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

It isn't really a gambit, since Black can't hold the extra pawn comfortably. [Full Queen's Gambit lesson](/lessons/popular-openings/queens-gambit) or [drill the moves](/openings/queens-gambit).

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

Black's structure stays healthy and the king is rarely in danger. [Full Caro-Kann lesson](/lessons/popular-openings/caro-kann) or [drill the moves](/openings/caro-kann).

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

The plan is always clear: hit the base of White's pawn chain with ...c5. The price is a passive bishop on c8. [Full French Defense lesson](/lessons/popular-openings/french-defense) or [drill the moves](/openings/french-defense).

### Sicilian Defense: play for a win

${board(`
flip: true
moves: e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6
caption: The Najdorf, one of the sharpest lines of the Sicilian.
`)}

It is the most popular reply among strong players, and also the one with the most to learn. [Full Sicilian lesson](/lessons/popular-openings/sicilian-defense) or [drill the moves](/openings/sicilian-defense).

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

[Full King's Indian lesson](/lessons/popular-openings/kings-indian-defense) or [drill the moves](/openings/kings-indian-defense).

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
  {
    slug: 'how-to-teach-chess-to-kids',
    group: 'Start here',
    title: 'How to teach chess to kids',
    seoTitle: 'How to Teach Chess to Kids, Step by Step',
    description: 'Teach chess to a child one piece at a time with short mini-games. What to do at ages 3 to 5, 6 to 8 and 9 up, in what order, and the mistakes to avoid.',
    answer: 'Teach one piece at a time and turn each into a small game. Start with pawns alone, add the other pieces over several short sessions, then teach check and checkmate, and only then play a full game. Stop while it is still fun.',
    content: `
## What to expect by age

Children differ a lot, so treat this as a rough guide.

| Age | What usually works | Session |
|---|---|---|
| 3 to 5 | Naming the pieces, setting up the board, one-piece games | 5 to 10 min |
| 6 to 8 | All the moves, checkmate in one, full games with help | 15 to 20 min |
| 9 and up | Full rules, simple tactics, a clock if they want one | 30 min |

## Step 1: the pawn game

Put out only the pawns and kings. First to get a pawn to the other end wins. It teaches moving, capturing and turn-taking with almost no rules.

${board(`
mode: interactive
respond: true
fen: 4k3/pppppppp/8/8/8/8/PPPPPPPP/4K3 w - - 0 1
caption: You are White. Get a pawn across. The board plays back.
`)}

## Step 2: add one piece at a time

Rook first, then bishop, then queen, because they move in straight lines. Leave the knight for last. For each new piece, scatter a few pawns on the board and ask: *how few moves do you need to capture them all?*

Each piece has its own short lesson: [rook](/lessons/piece-movement/rook-movement), [bishop](/lessons/piece-movement/bishop-movement), [queen](/lessons/piece-movement/queen-movement), [king](/lessons/piece-movement/king-movement) and [knight](/lessons/piece-movement/knight-movement).

## Step 3: check, then checkmate

Explain check as "I'm going to take your king next." Checkmate is when nothing can be done about it. Then let them find some:

${board(`
mode: interactive
fen: 7k/R7/6K1/8/8/8/8/8 w - - 0 1
solution: Ra8#
goal: Checkmate in one
hint: Slide the rook to the king's row.
success: Checkmate! The white king guards every way out.
caption: White to move.
`)}

There are more easy ones in [mate in 1](/puzzles/mate-in-1).

## Step 4: a whole game, with help

Play with take-backs allowed. When they are about to lose a piece, don't say the move. Ask "is everything safe?" instead. Save castling and en passant until they ask or need them.

## What puts children off

- **Losing every game.** Start without your queen, or swap sides halfway through.
- **Long explanations.** Show it, then let them move.
- **Correcting every move.** Pick one thing per game.
- **Going on too long.** End while they still want more.
`,
    faqs: [
      { q: 'What is the best age to start chess?', a: 'Many children can learn the moves at around 5 or 6. Younger ones can enjoy games with one or two kinds of piece. There is no age that is too late.' },
      { q: 'How do I teach chess to a 5 year old?', a: 'Keep it to five or ten minutes, use one kind of piece at a time, and play the pawn game before anything else. Full games can wait.' },
      { q: 'Should I let my child win at chess?', a: 'It is better to give them a head start than to lose on purpose. Playing without your queen makes it a real contest, and their wins are earned.' },
      { q: 'Which piece should I teach first?', a: 'The pawn, because the pawn game works on its own. Then the rook, bishop, queen and king, and the knight last.' },
    ],
    related: ['how-to-play-chess', 'chess-pieces', 'is-chess-good-for-your-brain'],
    published: DATE,
    updated: DATE,
  },
  {
    slug: 'when-to-resign-chess',
    group: 'Rules',
    title: 'When to resign, and other chess etiquette',
    seoTitle: 'When to Resign in Chess, and Other Etiquette',
    description: 'Should you resign or play on? How to resign politely, offer a draw and behave at the board, plus a lost position that is saved by a stalemate trick.',
    answer: 'You never have to resign. It makes sense when you are sure your opponent knows how to win from here and there are no tricks left. Beginners should usually play on, because opponents blunder and stalemate saves games.',
    content: `
## Resign or play on?

| Your situation | Suggestion |
|---|---|
| You are a beginner | Play on. You learn endgames, and anything can happen. |
| Your opponent is short of time | Play on. The clock counts too. |
| Down a queen against a strong player, no attack | Resigning is fine. |
| Checkmate next move and you can't stop it | Either. Many players let it happen on the board. |

Playing on is not rude. Letting your clock run down without moving because you are losing is.

## Why it can pay to play on

White is a whole rook down and about to be mated. Look at the white king, though: it has no legal move at all.

${board(`
mode: interactive
fen: 7k/1Q5p/7p/8/8/4r3/5q2/7K w - - 0 1
solution: Qg7+
goal: Save the game
hint: If White had no queen, White would have no legal move.
success: The king must take the queen, and then White is stalemated. A draw from nowhere.
caption: White to move, and lost in every normal way.
`)}

## How to resign

Say "I resign" or offer your hand, then stop the clock. Some players tip their king over, but you don't have to. Online, press the resign button.

## Offering a draw

In a tournament, make your move, offer the draw, then press the clock. Your opponent can accept, say no, or simply move. Don't keep asking: repeated offers count as distracting them.

## Everyday manners

- Shake hands or say hello before the game and "good game" after it.
- Don't talk, sigh or tap during the other player's turn.
- Say "I adjust" before you straighten a piece. [Touch-move](/guides/chess-rules) applies in tournaments.
- Press the clock with the hand that moved the piece.
- Never comment on someone else's game while it is going on.
- No phone, and no engine help. That is cheating, online too.
`,
    faqs: [
      { q: 'Is it rude not to resign in chess?', a: 'No. The rules let you play until checkmate. It is only bad manners to stall, for example by leaving your clock running when you have no intention of moving.' },
      { q: 'Does resigning lose more rating than checkmate?', a: 'No. A loss is a loss, however it happens.' },
      { q: 'Should beginners ever resign?', a: 'Rarely. At beginner level, large advantages are thrown away all the time, and defending bad positions is good practice.' },
      { q: 'What does knocking over your king mean?', a: 'It is a traditional way to resign. Stopping the clock and offering a handshake is more usual.' },
    ],
    related: ['chess-rules', 'check-checkmate-stalemate', 'how-to-stop-blundering'],
    published: DATE,
    updated: DATE,
  },
  {
    slug: 'chess-gambits',
    group: 'Openings',
    title: 'Chess gambits for White and Black',
    seoTitle: 'Chess Gambits List: Best for White and Black',
    description: 'What a gambit is and which ones to try. The Queen’s, King’s, Evans and Danish gambits for White, the Benko, Budapest and more for Black, on live boards.',
    answer: 'A gambit is an opening where you offer material, usually a pawn, to get faster development, open lines or control of the center. The best known are the Queen’s Gambit and King’s Gambit for White and the Benko and Budapest for Black.',
    content: `
## Gambits for White

| Gambit | Moves | What you get |
|---|---|---|
| Queen's Gambit | 1.d4 d5 2.c4 | Center control. You usually win the pawn back. |
| King's Gambit | 1.e4 e5 2.f4 | The f-file and an early attack, with a looser king |
| Evans Gambit | 1.e4 e5 2.Nf3 Nc6 3.Bc4 Bc5 4.b4 | Time to build a big center |
| Danish Gambit | 1.e4 e5 2.d4 exd4 3.c3 | Two bishops aimed at Black's king |
| Smith-Morra Gambit | 1.e4 c5 2.d4 cxd4 3.c3 | Open files against the Sicilian |
| Vienna Gambit | 1.e4 e5 2.Nc3 Nf6 3.f4 | King's Gambit ideas in a safer version |

## Gambits for Black

| Gambit | Moves | What you get |
|---|---|---|
| Benko Gambit | 1.d4 Nf6 2.c4 c5 3.d5 b5 | Long-lasting pressure on the a- and b-files |
| Budapest Gambit | 1.d4 Nf6 2.c4 e5 | Quick piece play, and the pawn often comes back |
| Albin Counter-Gambit | 1.d4 d5 2.c4 e5 | A cramping pawn on d4 |
| Englund Gambit | 1.d4 e5 | One good trap. Unsound if White knows it. |

## The Queen's Gambit is not a real sacrifice

If Black takes the pawn and tries to keep it, White breaks through. Black has just played ...cxb5:

${board(`
mode: interactive
fen: rnbqkbnr/p3pppp/8/1p6/2pP4/4P3/1P3PPP/RNBQKBNR w KQkq - 0 6
solution: Qf3
goal: Punish Black for holding on to the pawn
hint: The long diagonal to a8 has just opened.
success: The rook on a8 is attacked, and Black must give up a piece to save it.
caption: After 1.d4 d5 2.c4 dxc4 3.e3 b5 4.a4 c6 5.axb5 cxb5. White to move.
`)}

Learn the whole opening in the [Queen's Gambit lesson](/lessons/popular-openings/queens-gambit).

## The Evans Gambit

${board(`
moves: e4 e5 Nf3 Nc6 Bc4 Bc5 b4 Bxb4 c3 Ba5 d4
caption: White gives the b-pawn to play c3 and d4 with gain of time.
`)}

You can see where this leads in the [Evergreen Game](/study/evergreen-game), one of the most famous attacks ever played.

## The trap in the Englund

${board(`
moves: d4 e5 dxe5 Nc6 Nf3 Qe7 Bf4 Qb4+ Bd2 Qxb2 Bc3 Bb4 Qd2 Bxc3 Qxc3 Qc1#
caption: White's mistake is 6.Bc3. Instead 6.Nc3 is strong.
`)}

## How to play against a gambit

- Take the pawn if you can see how to develop afterwards.
- Give it back at a good moment. Returning the pawn to finish development often leaves you better.
- Don't grab a second pawn while your king is in the center.
`,
    faqs: [
      { q: 'What does gambit mean in chess?', a: 'An opening in which a player offers material, usually a pawn, in exchange for activity such as quicker development or an attack.' },
      { q: 'What is the best gambit for beginners?', a: 'For White, the Queen’s Gambit is the soundest, and the Danish or Evans will teach you to attack. For Black, the Budapest is easy to learn.' },
      { q: 'Should you always accept a gambit?', a: 'No. Accepting is often fine, but declining and simply developing is a good choice when you don’t know the lines.' },
      { q: 'Is the Queen’s Gambit really a gambit?', a: 'Only in name. If Black takes on c4, White can nearly always win the pawn back.' },
    ],
    related: ['best-chess-openings-for-beginners', 'best-chess-openings-for-black', 'fried-liver-attack'],
    published: DATE,
    updated: DATE,
  },
  {
    slug: 'fried-liver-attack',
    group: 'Openings',
    title: 'The Fried Liver Attack',
    seoTitle: 'Fried Liver Attack: How to Play and Stop It',
    description: 'The Fried Liver Attack sacrifices a knight on f7 to drag the king into the open. Learn the moves on a live board, and the one reply that avoids it.',
    answer: 'The Fried Liver Attack is 1.e4 e5 2.Nf3 Nc6 3.Bc4 Nf6 4.Ng5 d5 5.exd5 Nxd5 6.Nxf7. White gives up a knight to pull the black king into the center. Black avoids it by playing 5...Na5 instead of taking on d5.',
    content: `
## The moves

${board(`
moves: e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 d5 exd5 Nxd5 Nxf7 Kxf7 Qf3+ Ke6 Nc3
caption: Black's king has to stand on e6 to keep the knight on d5.
`)}

White's knight and bishop both aim at f7, the square only the king defends. Black blocks the bishop with 4...d5, and the natural recapture 5...Nxd5 allows the sacrifice.

## Play it yourself

${board(`
mode: interactive
fen: r1bqkb1r/ppp2ppp/2n5/3np1N1/2B5/8/PPPP1PPP/RNBQK2R w KQkq - 0 6
solution: Nxf7
goal: Start the Fried Liver
hint: Give something up to bring the king out.
success: The knight forks queen and rook, so the king has to take it.
caption: Black has just taken on d5. White to move.
`)}

${board(`
mode: interactive
fen: r1bq1b1r/ppp2kpp/2n5/3np3/2B5/8/PPPP1PPP/RNBQK2R w KQ - 0 7
solution: Qf3+
goal: Check the king and attack d5 again
hint: One queen move does both.
success: If the king goes back, White takes on d5 and is winning. So he must walk to e6.
caption: White to move.
`)}

After 7...Ke6 8.Nc3 White piles up on the pinned knight. Black has an extra piece and can fight on with exact moves, but it is very hard to defend in a real game.

## How to stop it

Don't take on d5. Attack the bishop first:

${board(`
mode: interactive
flip: true
fen: r1bqkb1r/ppp2ppp/2n2n2/3Pp1N1/2B5/8/PPPP1PPP/RNBQK2R b KQkq - 0 5
solution: Na5
goal: Avoid the Fried Liver
hint: Which white piece makes f7 weak? Hit it with your knight.
success: The bishop has to react, and the attack on f7 is over.
caption: Black to move.
`)}

The main line goes 6.Bb5+ c6 7.dxc6 bxc6. Black is a pawn down but has quick development and the initiative.

If you would rather not enter any of this, answer 3.Bc4 with **3...Bc5**. Then 4.Ng5 simply loses the knight to the queen.

## Who should play it

It is a good weapon at beginner level because 5...Nxd5 looks so natural. Learn the normal [Italian Game](/lessons/popular-openings/italian-game) as well, since better players will know 5...Na5.
`,
    faqs: [
      { q: 'Why is it called the Fried Liver Attack?', a: 'The name is usually explained as a translation of the Italian “fegatello”, from a saying about being dead as a piece of liver. The line itself goes back to Giulio Polerio in about 1610.' },
      { q: 'Is the Fried Liver Attack good?', a: 'It is dangerous and scores well against players who don’t know it. Against 5...Na5 White never gets it, so it can’t be forced.' },
      { q: 'How do you counter the Fried Liver?', a: 'Play 5...Na5 instead of 5...Nxd5, or avoid the whole line with 3...Bc5.' },
      { q: 'What if White plays 6.d4 instead?', a: 'That is the Lolli Attack. It is also very strong, which is another reason to avoid 5...Nxd5.' },
    ],
    related: ['best-chess-openings-for-beginners', 'chess-gambits', 'fastest-checkmates'],
    published: DATE,
    updated: DATE,
  },
  {
    slug: 'chess-strategy-for-beginners',
    group: 'Get better',
    title: 'Chess strategy for beginners',
    seoTitle: 'Chess Strategy for Beginners: 7 Simple Rules',
    description: 'What to do when there is nothing to attack. Seven simple chess strategy rules for the opening, middlegame and endgame, with positions to try on a board.',
    answer: 'Control the center, develop every piece, castle early, put rooks on open files, improve your worst piece, trade when you are ahead, and bring your king out in the endgame. When you don’t see a tactic, one of these gives you a useful move.',
    content: `
Tactics win pieces. Strategy tells you what to do on all the other moves.

## 1. Control the center

Pieces in the middle reach more squares. Open with a central pawn and aim your knights at d4, e4, d5 and e5. [Lesson](/lessons/opening-principles/center-control)

## 2. Develop everything before you attack

Move each piece once before moving any piece twice. An attack with two pieces rarely works against a defense with four. [Lesson](/lessons/opening-principles/develop-pieces)

## 3. Castle early

Your king is safer in the corner, and your rook joins the game. Aim to castle within the first ten moves. [Lesson](/lessons/opening-principles/king-safety)

## 4. Put rooks on open files

A rook behind its own pawns does nothing. A file with no pawns is a road into the enemy position.

${board(`
mode: interactive
fen: r4rk1/ppp2ppp/2n5/8/8/2N5/PPP2PPP/R4RK1 w - - 0 1
solution: Rad1 Rfd1
goal: Use the open file
hint: One file has no pawns on it at all.
success: The rook controls the d-file and can go to d7 later.
caption: White to move.
`)}

## 5. Improve your worst piece

When you have no plan, find your least useful piece and give it a better square. Knights love squares that enemy pawns can never attack.

${board(`
mode: interactive
fen: r2q1rk1/pp3ppp/3p4/4p3/8/2N5/PPP2PPP/R2Q1RK1 w - - 0 1
solution: Nd5
goal: Find the knight's dream square
hint: Which central square can no black pawn ever attack?
success: Nothing can chase the knight from d5. That is called an outpost.
caption: White to move.
`)}

## 6. Trade pieces when you are ahead

With an extra piece, every even trade makes the extra one count for more. When you are behind, keep pieces on and look for complications.

## 7. Use your king in the endgame

Once the queens are off, the king is a fighting piece. Walk it to the center. [Lesson](/lessons/endgame-basics/king-pawn-endgame)

## A thirty-second plan

If you are stuck, ask in this order:

1. Is anything of mine or theirs undefended? Then it's a [tactic](/guides/chess-tactics).
2. Is my king safe?
3. Which of my pieces is doing the least?
4. Which pawn move or file would open the position in my favor?
`,
    faqs: [
      { q: 'What is the best strategy in chess for beginners?', a: 'Develop your pieces, castle, and check every move for undefended pieces. That beats any clever plan until you stop losing material.' },
      { q: 'What is the difference between strategy and tactics?', a: 'Tactics are short forcing sequences that win something now. Strategy is the slower work of putting your pieces and pawns where tactics will favor you.' },
      { q: 'Is there a strategy that always wins?', a: 'No. Nobody knows a forced win from the starting position, and most experts expect perfect play to end in a draw.' },
      { q: 'What should I do when I have no plan?', a: 'Improve your worst-placed piece. It is almost never a bad move.' },
    ],
    related: ['how-to-get-better-at-chess', 'chess-tactics', 'how-to-stop-blundering'],
    published: DATE,
    updated: DATE,
  },
  {
    slug: 'how-to-stop-blundering',
    group: 'Get better',
    title: 'How to stop blundering in chess',
    seoTitle: 'How to Stop Blundering in Chess',
    description: 'Why you keep hanging pieces and how to stop: a ten-second check before every move, the five most common kinds of blunder, and positions to test yourself.',
    answer: 'Before every move, look at what your opponent’s last move threatens, then picture your move and ask what they could check, capture or attack next. Do it every single move, and play games slow enough to have time for it.',
    content: `
## The ten-second check

**Before you choose a move:** what did my opponent's last move change? What does it attack?

**Before you play your move:** picture it on the board, then look for their

1. checks,
2. captures,
3. attacks on something valuable.

If nothing hurts, play it. The second half is the part people skip.

## Test it: is that pawn free?

Black has just jumped into d4 and left the e5 pawn undefended. It looks like a gift.

${board(`
mode: interactive
fen: r1bqkbnr/pppp1ppp/8/4p3/2BnP3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4
solution: Nxd4 c3 O-O
goal: Find a safe move
hint: If the knight takes on e5, what can the black queen attack?
success: Good. You didn't take the bait on e5.
caption: White to move. Don't rush.
`)}

This is what happens to players who grab it:

${board(`
moves: e4 e5 Nf3 Nc6 Bc4 Nd4 Nxe5 Qg5 Nxf7 Qxg2 Rf1 Qxe4+ Be2 Nf3#
caption: One greedy move, and the queen hits the knight and g2 together.
`)}

## The five usual blunders

| Blunder | What to check |
|---|---|
| Moving a piece onto an attacked square | Count attackers and defenders of the square |
| Moving a defender away | What was this piece protecting? |
| Missing a fork | Can a knight or pawn hit two of my pieces? |
| Forgetting the back rank | Does my king have an escape square? |
| Missing a long-range piece | Trace every enemy bishop, rook and queen to the edge |

Practice the patterns that catch you: [forks](/puzzles/fork), [pins](/puzzles/pin), [discovered attacks](/puzzles/discovered-attack) and [back rank mates](/puzzles/back-rank-mate).

## Why it keeps happening

- **You play too fast.** Try games of 15 minutes or more. See [time controls](/guides/chess-time-controls).
- **You look only at your own plan.** Spend half your time on theirs.
- **You relax when winning.** Many blunders come right after you win something.
- **You are tilted.** After two losses in a row, take a break.

## Find your own pattern

[Play the computer](/play) and open the review. It marks each blunder and turns them into puzzles. After five games you will probably see the same kind again and again. Work on that one first.
`,
    faqs: [
      { q: 'What is a blunder in chess?', a: 'A very bad move, one that loses a piece, the game or a winning position. A smaller error is called a mistake, and a slight one an inaccuracy.' },
      { q: 'Why do I keep blundering in chess?', a: 'Usually because you check your own idea but not the reply to it. Playing too fast makes this much worse.' },
      { q: 'What does ?? mean in chess notation?', a: 'It marks a blunder. A single ? is a mistake, ! is a good move and !! a brilliant one.' },
      { q: 'Do grandmasters blunder?', a: 'Yes, though far less often. World champions have overlooked checkmate in one move in serious games.' },
    ],
    related: ['how-to-get-better-at-chess', 'chess-tactics', 'chess-strategy-for-beginners'],
    published: DATE,
    updated: DATE,
  },
  {
    slug: 'checkmate-patterns',
    group: 'Get better',
    title: 'Checkmate patterns you should know',
    seoTitle: 'Checkmate Patterns: 10 to Know, with Boards',
    description: 'Ten common checkmate patterns with names: back rank, smothered, Anastasia’s, Boden’s, opera, epaulette and more. Play the winning move on each board.',
    answer: 'Checkmate patterns are arrangements of pieces that trap the king and come up again and again. Learn the back rank mate, the ladder, the supported queen and the smothered mate first, because they finish more games than all the others.',
    content: `
## The list

| Pattern | Pieces | In one line |
|---|---|---|
| [Back rank mate](/lessons/checkmate-patterns/back-rank-mate) | Rook or queen | The king is stuck behind his own pawns |
| [Ladder mate](/lessons/checkmate-patterns/two-rook-mate) | Two rooks | They push the king back row by row |
| [Scholar's mate](/lessons/checkmate-patterns/scholars-mate) | Queen and bishop | The four-move mate on f7 |
| [Arabian mate](/lessons/checkmate-patterns/arabian-mate) | Rook and knight | The king is trapped in the corner |
| Supported queen | Queen and a helper | The queen lands next to the king, protected |
| [Smothered mate](/lessons/checkmate-patterns/smothered-mate) | Knight | The king is blocked in by his own pieces |
| Anastasia's mate | Rook and knight | The king is caught on the edge |
| Boden's mate | Two bishops | Crossing diagonals |
| Opera mate | Rook and bishop | The rook lands next to the king, protected |
| Epaulette mate | Queen | The king's own rooks block both sides |

Now play the ones that don't have a lesson of their own, plus the smothered mate.

## Supported queen

${board(`
mode: interactive
fen: 5rk1/5p1p/5PpQ/8/8/8/6PP/6K1 w - - 0 1
solution: Qg7#
goal: Checkmate in one
hint: Your f6 pawn protects two squares near the king.
success: The pawn guards the queen, so the king can't take her.
caption: White to move.
`)}

## Smothered mate

${board(`
mode: interactive
fen: 6rk/6pp/8/6N1/8/8/6PP/6K1 w - - 0 1
solution: Nf7#
goal: Checkmate with the knight
hint: The king can't move at all. Any safe check is mate.
success: Smothered. His own pieces took every square.
caption: White to move.
`)}

## Anastasia's mate

${board(`
mode: interactive
fen: 5r2/4Nppk/8/8/8/R7/6PP/6K1 w - - 0 1
solution: Rh3#
goal: Checkmate in one
hint: The knight already covers g8 and g6.
success: The rook takes the whole edge, and the knight takes the rest.
caption: White to move.
`)}

## Boden's mate

${board(`
mode: interactive
fen: 2kr3r/p2p1ppp/2p5/8/5B2/8/4BPPP/6K1 w - - 0 1
solution: Ba6#
goal: Checkmate with the bishops
hint: One bishop already covers b8 and c7.
success: Two diagonals cross in front of the king. This often follows a queen sacrifice on c6.
caption: White to move.
`)}

## Opera mate

${board(`
mode: interactive
fen: 4k3/5ppp/8/6B1/8/8/5PPP/3R2K1 w - - 0 1
solution: Rd8#
goal: Checkmate in one
hint: The bishop guards d8 and e7.
success: The same finish Paul Morphy played at the opera in 1858.
caption: White to move.
`)}

Replay the original in [the Opera Game](/study/opera-game).

## Epaulette mate

${board(`
mode: interactive
fen: 3rkr2/pp4pp/8/8/8/1Q6/6PP/6K1 w - - 0 1
solution: Qe6#
goal: Checkmate in one
hint: Two rooks take squares from their own king. You need the three in front.
success: The rooks sit on the king's shoulders like epaulettes.
caption: White to move.
`)}

## How to practice

Do [mate in 1](/puzzles/mate-in-1) until you spot them quickly, then [mate in 2](/puzzles/mate-in-2). In your own games, ask which squares the enemy king *can't* use. When there are only one or two left, look for a pattern.
`,
    faqs: [
      { q: 'What is the most common checkmate?', a: 'In games between beginners, back rank mates, queen mates next to the king and ladder mates come up all the time.' },
      { q: 'How many checkmate patterns are there?', a: 'There is no official number. Books name about thirty. The ten here are plenty to begin with.' },
      { q: 'How do I memorize checkmate patterns?', a: 'Play each one a few times on a board, then solve many easy mate puzzles. Recognition comes from repetition, not from learning the names.' },
    ],
    related: ['checkmate-with-king-and-rook', 'fastest-checkmates', 'chess-tactics'],
    published: DATE,
    updated: DATE,
  },
  {
    slug: 'checkmate-with-king-and-rook',
    group: 'Get better',
    title: 'How to checkmate with a king and rook',
    seoTitle: 'Checkmate with King and Rook, Step by Step',
    description: 'Force checkmate with just a king and rook: cut the king off, face him with your own king, check, repeat. Practice on a live board, plus which pieces can mate.',
    answer: 'Use the rook to fence the enemy king into part of the board. Bring your king up until the two kings face each other, then check with the rook to push him back a row. Repeat until he is on the edge, where the same check is mate.',
    content: `
## The final position

Every rook mate looks like this: the kings face each other, and the rook checks along the edge.

${board(`
mode: interactive
fen: 3k4/8/3K4/8/8/8/8/7R w - - 0 1
solution: Rh8#
goal: Checkmate in one
hint: Your king already covers the three squares in front.
success: That is the picture to aim for.
caption: White to move.
`)}

## The method

1. **Cut him off.** Put the rook on a row the king can't cross.
2. **Bring your king.** The rook can't do it alone.
3. **Wait for the kings to face each other** with one square between them.
4. **Check with the rook.** He has to step back a row.
5. **Repeat** until he runs out of rows.

If he attacks your rook, slide it to the far side of the same row. If it is your turn but he should be the one to move, make a waiting move with the rook along its row.

${board(`
fen: 8/4k3/8/4K3/8/8/8/R7 w - - 0 1
moves: Ra7+ Kd8 Kd6 Kc8 Rh7 Kb8 Kc6 Ka8 Kb6 Kb8 Rh8#
caption: The rook swings to h7 before the king can attack it.
`)}

## Your turn

${board(`
mode: interactive
respond: true
fen: 8/8/8/3k4/8/8/8/R3K3 w - - 0 1
caption: Mate the king. Black defends. Take as many moves as you need.
`)}

## The one trap: stalemate

${board(`
fen: k7/1R6/1K6/8/8/8/8/8 b - - 0 1
caption: Black to move. No check and no legal move, so it is a draw.
`)}

When the king is in the corner, check that he still has a square before you make a quiet move.

## Which pieces can force checkmate?

Each is with your own king against a lone king.

| You have | Can you force mate? |
|---|---|
| Queen | Yes, in at most 10 moves. [Lesson](/lessons/checkmate-patterns/queen-king-mate) |
| Rook | Yes, in at most 16 |
| Two bishops (opposite colors) | Yes, in at most 19. [Lesson](/lessons/endgame-basics/two-bishop-mate) |
| Bishop and knight | Yes, in at most 33, and it is difficult. [Lesson](/lessons/advanced-endgames/bishop-knight-mate) |
| Two knights | No. Mate exists, but the defender can always avoid it. |
| One bishop or one knight | No. The game is a draw at once. |
| One pawn | Only by promoting it. [Lesson](/lessons/endgame-basics/king-pawn-endgame) |

You have fifty moves without a capture or pawn move before your opponent can claim a draw, so all of these leave enough time.
`,
    faqs: [
      { q: 'Can you checkmate with just a king and rook?', a: 'Yes, always, against a lone king. With best play it takes 16 moves at most.' },
      { q: 'Can you checkmate with a king and two knights?', a: 'You can’t force it. Checkmate is possible only if the defender makes a mistake.' },
      { q: 'Can you checkmate with a king and bishop?', a: 'No. A king and one bishop can’t trap a lone king, so the game is a draw. The same is true for one knight.' },
      { q: 'What is the 50-move rule in this ending?', a: 'If fifty moves by each side pass without a capture or a pawn move, either player can claim a draw. Sixteen moves is well inside that.' },
    ],
    related: ['checkmate-patterns', 'check-checkmate-stalemate', 'how-to-get-better-at-chess'],
    published: DATE,
    updated: DATE,
  },
  {
    slug: 'who-invented-chess',
    group: 'About chess',
    title: 'Who invented chess?',
    seoTitle: 'Who Invented Chess? A Short History',
    description: 'No single person invented chess. It grew from chaturanga in India around the 6th century, passed through Persia, and got its modern rules in Europe by 1500.',
    answer: 'Nobody knows of a single inventor. Chess grew out of chaturanga, a war game played in India around the 6th century. It spread through Persia and the Islamic world to Europe, where the modern moves of the queen and bishop appeared in the late 1400s.',
    content: `
## The short timeline

| When | What happened |
|---|---|
| Around the 6th century | Chaturanga is played in northern India |
| 7th century onward | Persia adopts it as shatranj, and it spreads across the Islamic world |
| By about 1000 | The game reaches Spain and the rest of Europe |
| About 1475 to 1500 | The queen and bishop get their modern powers in Spain and Italy |
| 1851 | First international tournament, in London |
| 1886 | First official world championship match, won by Wilhelm Steinitz |
| 1924 | FIDE, the world chess federation, is founded in Paris |
| 1997 | The computer Deep Blue beats world champion Garry Kasparov in a match |

## From elephants to bishops

Chaturanga means "four parts", for the four parts of an Indian army. Each became a piece you know:

| Army | Chess piece today |
|---|---|
| Foot soldiers | Pawns |
| Horses | Knights |
| Elephants | Bishops |
| Chariots | Rooks |

The king had an adviser beside him who could move only one square diagonally. In Europe the adviser became the queen.

## The change that made modern chess

In the old game, the queen and bishop were weak and games were slow. In the late 1400s both became long-range pieces. Suddenly a game could end in a few moves, and players began to write down openings and traps.

The [fastest checkmates](/guides/fastest-checkmates) on this site would have been impossible before that.

## Where the words come from

"Checkmate" comes from the Persian *shah mat*, usually translated as "the king is helpless". The word "chess" itself also goes back to *shah*, king.

## The first great games

Some of the games that made chess famous date from the 1850s. Replay the [Immortal Game](/study/immortal-game) from 1851 or the [Opera Game](/study/opera-game) from 1858.
`,
    faqs: [
      { q: 'What country did chess come from?', a: 'India, as far as the evidence shows. Its ancestor chaturanga was played there around the 6th century.' },
      { q: 'How old is chess?', a: 'About 1,500 years, counting from chaturanga. The rules we use now are a little over 500 years old.' },
      { q: 'Was chess invented in China?', a: 'China has its own related game, xiangqi. Most historians trace both games to a common source and place that source in India, though this is debated.' },
      { q: 'Who was the first world chess champion?', a: 'Wilhelm Steinitz, who won the first official title match in 1886.' },
    ],
    related: ['how-many-chess-games', 'chess-vs-checkers', 'chess-pieces'],
    published: DATE,
    updated: DATE,
  },
  {
    slug: 'how-many-chess-games',
    group: 'About chess',
    title: 'Chess in numbers',
    seoTitle: 'How Many Chess Games Are Possible?',
    description: 'More possible chess games than atoms in the observable universe, 20 first moves and 204 squares on the board. The numbers people ask about, explained.',
    answer: 'There are at least 10 to the power of 120 possible chess games, by Claude Shannon’s famous estimate. The number of legal positions is far smaller, about 4.8 times 10 to the power of 44. Both are too large for any computer to check them all.',
    content: `
## The big numbers

| Question | Answer |
|---|---|
| Possible games | About 10^120 (Shannon's low estimate) |
| Legal positions | About 4.8 × 10^44 |
| Atoms in the observable universe | About 10^80, for comparison |

A *game* is a whole sequence of moves, and a *position* is one arrangement of pieces. Many games pass through the same position, which is why the two numbers differ so much.

## How fast it grows

| After | Different ways to play |
|---|---|
| White's first move | 20 |
| Black's first move | 400 |
| White's second move | 8,902 |
| Black's second move | 197,281 |

White's 20 first moves are 16 pawn moves and 4 knight moves. Try them:

${board(`
mode: interactive
respond: true
caption: Twenty legal first moves. Pick one.
`)}

## Small numbers people ask about

| Question | Answer |
|---|---|
| Pieces in a set | 32: 16 for each side |
| Squares on the board | 64, half light and half dark |
| Squares of every size on the board | 204, counting 2×2, 3×3 and so on |
| Opening codes in the standard encyclopedia | 500, from A00 to E99 |
| Most legal moves in one position | 218, in a composed position |
| Longest tournament game | 269 moves, Nikolić against Arsović in 1989, a draw |

## Is chess solved?

No. Solving chess would mean knowing the result with perfect play from the first move, and nobody does. Most experts expect a draw.

Small endings *are* solved. Databases called tablebases hold the perfect result for every position with seven pieces or fewer, kings included.
`,
    faqs: [
      { q: 'How many possible chess games are there?', a: 'At least 10 to the power of 120, a 1 followed by 120 zeros. That is Claude Shannon’s estimate from 1950, and it is meant as a low one.' },
      { q: 'How many chess pieces are there?', a: '32 in a set. Each side has one king, one queen, two rooks, two bishops, two knights and eight pawns.' },
      { q: 'How many chess openings are there?', a: 'There is no fixed number. The Encyclopaedia of Chess Openings sorts them into 500 codes, and there are well over a thousand named lines.' },
      { q: 'Will chess ever be solved?', a: 'Not in the near future. There are too many positions to store or check, even though only those needed for a proof would have to be searched.' },
    ],
    related: ['who-invented-chess', 'chess-pieces', 'chess960'],
    published: DATE,
    updated: DATE,
  },
  {
    slug: 'is-chess-a-sport',
    group: 'About chess',
    title: 'Is chess a sport?',
    seoTitle: 'Is Chess a Sport? The Arguments, Both Ways',
    description: 'The International Olympic Committee recognizes chess, but it is not in the Olympics. Why many people call chess a sport, and the best case against it.',
    answer: 'Officially, often yes. The International Olympic Committee recognized the world chess federation, FIDE, in 1999, and many countries treat chess as a sport. It is not an Olympic event, though, and some people reserve the word for physical contests.',
    content: `
## The case for

- **Official recognition.** The IOC recognized FIDE as a sports federation in 1999.
- **It has been a medal event.** Chess was part of the Asian Games in 2006, 2010 and the 2022 edition held in 2023.
- **Real competition.** There are ratings, titles, national teams, arbiters, a world championship and anti-doping rules.
- **Training and stamina.** A classical game can last five hours or more, and top players work on fitness as well as openings.

## The case against

- **No physical skill decides the result.** You could tell someone your moves and play just as well.
- **Not every country agrees.** Some sports bodies require physical activity and don't recognize chess.
- **It's a board game.** By that view, it belongs with bridge and Go as a "mind sport".

## Is chess in the Olympics?

No. Recognition by the IOC doesn't put a sport on the program. Chess has its own team event, the **Chess Olympiad**, normally held every two years and organized by FIDE. Despite the name, it is not part of the Olympic Games.

## So which is it?

It depends on your definition. If a sport is organized competition with training and skill, chess fits. If it has to test the body, chess doesn't. "Mind sport" is a fair middle.

Either way, the way to get better is the same: [practice with a plan](/guides/how-to-get-better-at-chess).
`,
    faqs: [
      { q: 'Is chess recognized as a sport by the Olympics?', a: 'The IOC has recognized the world chess federation since 1999, but chess is not on the Olympic program.' },
      { q: 'Why is chess considered a sport?', a: 'Because it is organized competition with rules, ratings, professional players and long training, and because many sports authorities recognize it.' },
      { q: 'What is the Chess Olympiad?', a: 'An international team tournament run by FIDE, normally every two years. It is separate from the Olympic Games.' },
      { q: 'Do chess players get drug tested?', a: 'They can be. FIDE follows the World Anti-Doping Code, and players may be tested at major events.' },
    ],
    related: ['is-chess-good-for-your-brain', 'chess-grandmaster', 'chess-time-controls'],
    published: DATE,
    updated: DATE,
  },
  {
    slug: 'is-chess-good-for-your-brain',
    group: 'About chess',
    title: 'Is chess good for your brain?',
    seoTitle: 'Is Chess Good for Your Brain? What Studies Say',
    description: 'Does chess make you smarter? An honest look at the research: what a meta-analysis and a trial with 4,009 pupils found, and what chess does teach you.',
    answer: 'Chess is demanding, enjoyable thinking, but there is no strong evidence that it raises general intelligence. Small studies found gains in school subjects, while a large, careful trial in England found none in maths. What it reliably improves is chess.',
    content: `
## What the research says

**Early studies looked good.** A 2016 meta-analysis by Giovanni Sala and Fernand Gobet pooled 24 studies of children taught chess. It found a modest average benefit, a little larger in maths than in reading.

**The better the study, the smaller the effect.** The same authors warned that hardly any of those studies compared chess with another new activity. Children often improve just because something fresh and exciting is happening. When chess was compared with other activities, the advantage mostly disappeared.

**The big trial found nothing in maths.** In England, 100 schools and 4,009 pupils took part in a randomized trial. A year after the chess lessons ended, the pupils who had them scored no better in maths than those who had not.

## Aren't chess players smarter?

On average, chess players do score higher on some thinking tests. That doesn't show chess caused it. People who already enjoy that kind of puzzle may be the ones who take up chess and stay with it.

## What about memory and aging?

Some studies link board games and other mentally active hobbies with a lower risk of dementia. Those studies can't show that the games are the reason, because healthier people may simply play more. Chess is a fine way to stay mentally active. It is not a proven treatment.

## What chess does teach

These are things you practice in every game, whether or not they carry over to the rest of life:

- stopping to think before you act,
- looking at a situation from the other side,
- losing, finding out why, and trying again,
- concentrating on one thing for a long time.

## The best reason to play

It's fun, it's free, and you can enjoy it at any age and any level. If that is reason enough, start with [how to play](/guides/how-to-play-chess).
`,
    faqs: [
      { q: 'Does chess increase IQ?', a: 'There is no good evidence that it does. Skill at chess mostly stays with chess.' },
      { q: 'Is chess good for kids?', a: 'It can be a great hobby: it practices patience and concentration, and it is social. Don’t expect it to raise school grades by itself.' },
      { q: 'Does chess prevent dementia?', a: 'It is not proven. Some studies link mentally active hobbies with lower risk, but they can’t show that the hobby is the cause.' },
      { q: 'Do you need a high IQ to be good at chess?', a: 'No. Practice explains far more of the difference between players, especially below master level.' },
    ],
    related: ['how-to-teach-chess-to-kids', 'is-chess-a-sport', 'how-to-get-better-at-chess'],
    published: DATE,
    updated: DATE,
  },
  {
    slug: 'chess-grandmaster',
    group: 'About chess',
    title: 'What is a chess grandmaster?',
    seoTitle: 'Chess Grandmaster: What It Takes to Be One',
    description: 'Grandmaster is the highest chess title. The rating and norms you need, how many grandmasters there are, the youngest ever, and how the other titles compare.',
    answer: 'Grandmaster (GM) is the highest title in chess apart from world champion. FIDE awards it for life to players who reach a rating of 2500 and score grandmaster norms, usually three, covering at least 27 games. There are roughly 1,900 worldwide.',
    content: `
## How to become a grandmaster

You need both of these:

1. **A rating of 2500.** You only have to reach it once, even for a day.
2. **Norms covering at least 27 games.** A norm is a result at about 2600 level in a tournament with enough titled players from different countries. That usually means three norms.

Once you have the title, you keep it for life, even if your rating falls.

## All the titles

| Title | Short | Rating needed | Norms |
|---|---|---|---|
| Grandmaster | GM | 2500 | Yes |
| International Master | IM | 2400 | Yes |
| FIDE Master | FM | 2300 | No |
| Candidate Master | CM | 2200 | No |

There are also titles only for women: WGM (2300), WIM (2200), WFM (2100) and WCM (2000). Women can earn every open title too, and dozens are full grandmasters.

## Records

- **Youngest ever:** Abhimanyu Mishra, at 12 years, 4 months and 25 days, in 2021.
- **Second youngest:** Faustino Oro, at 12 years, 6 months and 26 days, in 2026.
- **First official list:** FIDE named 27 grandmasters in 1950.
- **First woman:** Nona Gaprindashvili, in 1978.

*Records checked in December 2026.*

## Could you become one?

It is possible, but rare. Most grandmasters started as children and spent years on serious training. A more useful goal is your next 200 points. See [what a good rating is](/guides/chess-ratings) and [how to improve](/guides/how-to-get-better-at-chess).

To see how the greats thought, replay the [Game of the Century](/study/game-of-the-century), won by Bobby Fischer at 13.
`,
    faqs: [
      { q: 'How many chess grandmasters are there?', a: 'Roughly 1,900 people hold the title. The number grows every year as FIDE confirms new ones.' },
      { q: 'What rating is a grandmaster?', a: '2500 or more at some point, plus norms. Many grandmasters are rated below 2500 today, because the title is for life.' },
      { q: 'Who is the youngest grandmaster ever?', a: 'Abhimanyu Mishra of the United States, who qualified in 2021 at 12 years, 4 months and 25 days. The record still stood in December 2026.' },
      { q: 'What is higher than a grandmaster?', a: 'No regular title. “Super grandmaster” is an informal name for players rated above about 2700. Only the world champion stands higher.' },
    ],
    related: ['chess-ratings', 'how-to-get-better-at-chess', 'is-chess-a-sport'],
    published: DATE,
    updated: DATE,
  },
  {
    slug: 'chess960',
    group: 'About chess',
    title: 'What is Chess960?',
    seoTitle: 'Chess960 Rules: Fischer Random Explained',
    description: 'Chess960, or Fischer Random, shuffles the back row into one of 960 setups. The rules, how castling works, why there are 960, and how to start a game.',
    answer: 'Chess960, also called Fischer Random or Freestyle Chess, is chess with the back-row pieces shuffled into one of 960 starting positions. Everything else is the same, except that castling needs a small extra rule. It takes memorized openings out of the game.',
    content: `
## One of the 960

${board(`
fen: nrbbqknr/pppppppp/8/8/8/8/PPPPPPPP/NRBBQKNR w - - 0 1
caption: A legal Chess960 setup. Black's pieces mirror White's.
`)}

## Setup rules

- Pawns start where they always do.
- The two bishops stand on opposite colors.
- The king stands somewhere between the two rooks.
- Black's back row mirrors White's.

You can draw a position with an app, with dice, or by picking pieces out of a bag.

## Why exactly 960?

1. One bishop goes on a light square and one on a dark: 4 × 4 = 16 ways.
2. The queen takes any of the 6 squares left: 16 × 6 = 96.
3. The knights take 2 of the remaining 5, which can be done 10 ways: 96 × 10 = **960**.
4. The last three squares are rook, king, rook, in that order.

Normal chess is one of the 960. In the usual numbering it is position 518.

## How castling works

King and rook end up **on the same squares as in normal chess**, wherever they started:

| Side | King lands on | Rook lands on |
|---|---|---|
| Toward the h-file | g-file | f-file |
| Toward the a-file | c-file | d-file |

The usual conditions hold: neither piece has moved, and the king is not in check, doesn't pass through check and doesn't end in check. All squares both pieces travel over must be empty apart from the two of them. Sometimes only one of them has to move. Say "castling" out loud so there is no confusion.

## Where it came from

Bobby Fischer, a former world champion, announced it in Buenos Aires in June 1996. He wanted games decided by thinking at the board, not by openings learned at home. FIDE added it to an appendix of the Laws of Chess in 2008.

## Tips for your first game

- Look for undefended pawns at the start. Some setups have one that can be attacked at once.
- Get your knights and bishops out and fight for the center. The [opening principles](/lessons/opening-principles/develop-pieces) still work.
- Decide early where your king will be safe.
`,
    faqs: [
      { q: 'Is Chess960 the same as Fischer Random?', a: 'Yes. Fischer Random, Chess960 and Freestyle Chess are names for the same game.' },
      { q: 'Is Chess960 harder than normal chess?', a: 'The moves are the same. It feels harder at first because you can’t rely on openings you know, but that is true for your opponent too.' },
      { q: 'Can you castle in Chess960?', a: 'Yes. The king and rook finish on the same squares as in ordinary castling, whatever squares they started from.' },
      { q: 'Should beginners play Chess960?', a: 'Learn normal chess first, since lessons and puzzles assume it. After that it is a fun way to practice thinking from move one.' },
    ],
    related: ['chess-rules', 'how-many-chess-games', 'how-to-set-up-a-chess-board'],
    published: DATE,
    updated: DATE,
  },
  {
    slug: 'chess-vs-checkers',
    group: 'About chess',
    title: 'Chess vs checkers: what is the difference?',
    seoTitle: 'Chess vs Checkers: Differences and Which Is Harder',
    description: 'Same board, very different games. Compare chess and checkers on pieces, moves, captures, winning and difficulty, and decide which to learn first.',
    answer: 'Both use the same 64-square board. In checkers all the pieces start out equal, move diagonally and must capture by jumping. In chess there are six kinds of piece, captures are optional, and you win by trapping one piece, the king.',
    content: `
## Side by side

This compares chess with American checkers, also called English draughts.

| | Chess | Checkers |
|---|---|---|
| Board | 8×8, all 64 squares | 8×8, only the 32 dark squares |
| Pieces each | 16, of six kinds | 12, all the same |
| Moves first | White | The darker pieces |
| Movement | Different for each piece | One square diagonally forward |
| Capturing | Move onto the piece. Optional. | Jump over it. Compulsory. |
| Several captures in one turn | No | Yes, as a chain of jumps |
| Reaching the far row | A pawn becomes a queen, rook, bishop or knight | A piece becomes a king and can move backward |
| How you win | Checkmate the king | Capture or block every enemy piece |
| Draws | Common between strong players | Very common between strong players |

## Which is harder?

Checkers is quicker to learn: a few minutes against perhaps an hour for chess. Chess has far more possible positions, about 10^44 against about 10^20.

Checkers has even been **solved**. In 2007 a team led by Jonathan Schaeffer proved that perfect play by both sides ends in a draw. Chess is nowhere near that. See [chess in numbers](/guides/how-many-chess-games).

Checkers is still a deep game between experts. Being solved by a computer doesn't make it easy for people.

## Which should you learn first?

- **With a small child**, checkers is an easy start, and so is the [pawn game](/guides/how-to-teach-chess-to-kids).
- **For variety**, choose chess. Six kinds of piece make every game different.
- You don't need one to learn the other.

## Can you use the same board?

Yes. Both games use an 8×8 board with alternating colors. Only the pieces are different. In chess, remember to put a [light square in the right-hand corner](/guides/how-to-set-up-a-chess-board).

Ready to try? Here is [how to play chess](/guides/how-to-play-chess).
`,
    faqs: [
      { q: 'Is chess harder than checkers?', a: 'It takes longer to learn and has far more possible positions. At the top level both are very difficult to play well.' },
      { q: 'Is a chess board the same as a checkers board?', a: 'Yes, for American checkers. International draughts uses a larger 10×10 board.' },
      { q: 'Is checkers older than chess?', a: 'Its roots may be older. Related jumping games are ancient, but checkers on a chessboard took shape in medieval Europe, after chess existed.' },
      { q: 'Do you have to capture in chess?', a: 'No, unless capturing is the only legal way out of check. In checkers a jump is compulsory.' },
    ],
    related: ['how-to-play-chess', 'who-invented-chess', 'how-many-chess-games'],
    published: DATE,
    updated: DATE,
  },
];
