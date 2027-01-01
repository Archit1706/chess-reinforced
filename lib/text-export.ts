/**
 * Plain-Markdown versions of the content pages, for AI assistants and anything
 * else that reads text: /llms.txt, /llms-full.txt and `<page>.md`. Board blocks
 * become written positions, moves and answers.
 */
import { Chess } from 'chess.js';
import { drillPositions, endgamePath } from '@/lib/endgames/catalog';
import { guidePath, guides, type Guide } from '@/lib/guides';
import { catalog, findLesson, lessonPath, lessonSeoFor } from '@/lib/lessons/catalog';
import { parseChessBlock, parseQuizBlock } from '@/lib/lessons/blocks';
import { numberedLine } from '@/lib/lessons/line';
import { targetLabel } from '@/lib/lessons/playout';
import { practiceFor } from '@/lib/lessons/practice';
import { resultLabel, studyGames, type StudyGame } from '@/lib/famous-games/catalog';
import { openingLines, openingPath, openings } from '@/lib/openings/lines';
import { numbered } from '@/lib/openings/types';
import { puzzlesForTheme, puzzleThemePath } from '@/lib/puzzles/collections';
import { endgames, type Endgame } from '@/prisma/content/endgames';
import { puzzleThemes, type PuzzleTheme } from '@/prisma/content/puzzle-themes';
import { absoluteUrl } from '@/lib/site';
import type { Opening } from '@/prisma/content/openings';

function boardAsText(body: string): string {
  const b = parseChessBlock(body);
  const lines: string[] = [];
  if (b.goal) lines.push(`Exercise: ${b.goal}`);
  if (b.fen || !b.moves) lines.push(`Position (FEN): ${b.fen ?? new Chess().fen()}`);
  if (b.moves) lines.push(`Moves: ${numberedLine(b.fen, b.moves).join(' ')}`);
  b.notes?.forEach((note, i) => {
    if (note) lines.push(`${numberedLine(b.fen, b.moves ?? [])[i]}: ${note}`);
  });
  if (b.line) lines.push(`Answer: ${numberedLine(b.fen, b.line).join(' ')}`);
  if (b.target) lines.push(`Exercise: play it out against the board. ${targetLabel(b.target)}.`);
  if (b.solution) lines.push(`Answer: ${b.solution.join(' or ')}`);
  if (b.success) lines.push(`Why: ${b.success}`);
  if (b.caption) lines.push(`Note: ${b.caption}`);
  return lines.map((l) => `> ${l}`).join('  \n');
}

function quizAsText(body: string): string {
  const q = parseQuizBlock(body);
  if (!q) return '';
  return [`> Question: ${q.question}`, `> Answer: ${q.options[q.answer]}`, q.explain && `> Why: ${q.explain}`]
    .filter(Boolean)
    .join('  \n');
}

/** Content Markdown with boards written out and links made absolute. */
export function toPlainMarkdown(content: string): string {
  return content
    .replace(/^```chess\n([\s\S]*?)^```/gm, (_, body: string) => boardAsText(body))
    .replace(/^```quiz\n([\s\S]*?)^```/gm, (_, body: string) => quizAsText(body))
    .replace(/\]\((\/[^)]*)\)/g, (_, path: string) => `](${absoluteUrl(path)})`)
    .trim();
}

const source = (path: string) => `Source: ${absoluteUrl(path)}`;

const guideText = (g: Guide) =>
  [
    `# ${g.title}`,
    `${source(guidePath(g.slug))}  \nUpdated: ${g.updated}`,
    g.answer,
    toPlainMarkdown(g.content),
    '## Common questions',
    ...g.faqs.map((f) => `**${f.q}**  \n${f.a}`),
  ].join('\n\n') + '\n';

function lessonText(slug: string): string | null {
  const l = findLesson(slug);
  if (!l) return null;
  const practice = practiceFor(slug);
  return [
    `# ${l.title}`,
    `${source(lessonPath(l.moduleSlug, slug))}  \nPart of: ${l.moduleTitle}`,
    lessonSeoFor(slug).description,
    toPlainMarkdown(l.content),
    ...(practice.length
      ? [
          '## Practice from real games',
          practice.map((p, i) => `${i + 1}. ${p.sideToMove} to move. FEN: \`${p.fen}\`. Answer: ${p.answer}`).join('\n'),
        ]
      : []),
  ].join('\n\n') + '\n';
}

const gameText = (g: StudyGame) =>
  [
    `# ${g.title}`,
    source(`/study/${g.id}`),
    `White: ${g.white}  \nBlack: ${g.black}  \nPlayed: ${g.event}, ${g.year}  \nResult: ${g.result} (${resultLabel(g.result)})  \nOpening code: ${g.eco}`,
    ...g.story,
    '## Key moments',
    g.moments.map((m) => `- **${m.move}**: ${m.text}`).join('\n'),
    '## Moves (PGN)',
    g.pgn,
  ].join('\n\n') + '\n';

const puzzleText = (t: PuzzleTheme) =>
  [
    `# ${t.title}`,
    source(puzzleThemePath(t.slug)),
    t.intro,
    '## How to solve them',
    t.tips.map((tip) => `- ${tip}`).join('\n'),
    '## Puzzles',
    puzzlesForTheme(t.theme)
      .map((p, i) => `${i + 1}. ${p.sideToMove} to move, rated ${p.rating}. FEN: \`${p.fen}\`. Answer: ${p.answer}`)
      .join('\n'),
    'Puzzles from the Lichess open database (CC0).',
  ].join('\n\n') + '\n';

const openingText = (o: Opening) =>
  [
    `# ${o.name}`,
    `${source(openingPath(o.slug))}  \nPlayed by: ${o.side === 'w' ? 'White' : 'Black'}  \nStarts: ${o.first}`,
    o.intro,
    '## Main ideas',
    o.ideas.map((idea) => `- ${idea}`).join('\n'),
    ...openingLines(o).flatMap((l) => {
      const names = numbered(l.moves);
      return [
        `## ${l.name}`,
        `Moves: ${names.join(' ')}`,
        l.moves.flatMap((m, i) => (m.note ? [`- **${i % 2 ? `${(i + 1) / 2}...${m.san}` : names[i]}**: ${m.note}`] : [])).join('\n'),
        `Plan: ${l.plan}`,
      ];
    }),
  ].join('\n\n') + '\n';

const endgameText = (e: Endgame) =>
  [
    `# ${e.name}`,
    source(endgamePath(e.slug)),
    e.intro,
    '## How it is done',
    e.steps.map((s, i) => `${i + 1}. ${s}`).join('\n'),
    '## Positions to practice',
    drillPositions(e)
      .map((p) => {
        const best = p.best ? ` Best play needs ${p.best} moves.` : '';
        return `- **${p.name}**: ${p.fen.split(' ')[1] === 'w' ? 'White' : 'Black'} to move. ${targetLabel(p.target)}.${best} FEN: \`${p.fen}\`. Plan: ${p.idea}`;
      })
      .join('\n'),
  ].join('\n\n') + '\n';

export interface TextPage {
  /** Page path without the .md ending. */
  path: string;
  title: string;
  description: string;
  text: () => string;
}

export const textPages: { section: string; pages: TextPage[] }[] = [
  {
    section: 'Guides',
    pages: guides.map((g) => ({
      path: guidePath(g.slug), title: g.title, description: g.description, text: () => guideText(g),
    })),
  },
  ...catalog.map((m) => ({
    section: `Lessons: ${m.title}`,
    pages: m.lessons.map((l) => ({
      path: lessonPath(m.slug, l.slug),
      title: l.title,
      description: lessonSeoFor(l.slug).description,
      text: () => lessonText(l.slug) ?? '',
    })),
  })),
  {
    section: 'Opening trainer',
    pages: openings.map((o) => ({
      path: openingPath(o.slug), title: o.title, description: o.description, text: () => openingText(o),
    })),
  },
  {
    section: 'Endgame trainer',
    pages: endgames.map((e) => ({
      path: endgamePath(e.slug), title: e.title, description: e.description, text: () => endgameText(e),
    })),
  },
  {
    section: 'Famous games',
    pages: studyGames.map((g) => ({
      path: `/study/${g.id}`, title: g.title, description: g.description, text: () => gameText(g),
    })),
  },
  {
    section: 'Puzzle sets',
    pages: puzzleThemes.map((t) => ({
      path: puzzleThemePath(t.slug), title: t.title, description: t.description, text: () => puzzleText(t),
    })),
  },
];

export const allTextPages = textPages.flatMap((s) => s.pages);

const tools = [
  { path: '/play', title: 'Play the computer', description: 'Play chess against seven computer opponents with their own style, each at any level from about 800 to 2500, with hints and a full review afterwards.' },
  { path: '/two-player', title: 'Two players, one device', description: 'Play a friend on the same phone, tablet or computer, with a chess clock.' },
  { path: '/puzzles', title: 'Puzzle trainer', description: 'Daily puzzle, practice at your rating, timed Puzzle Rush and spaced review.' },
  { path: '/openings', title: 'Opening trainer', description: 'Learn 11 common openings move by move, then play each line from memory.' },
  { path: '/openings/timed', title: 'Timed opening drill', description: 'Positions from those opening lines, one after another: play the right move in as many as you can before time runs out.' },
  { path: '/openings/mine', title: 'Add your own openings', description: 'Paste a PGN with your own opening lines, variations and comments included, and practice them from memory with spaced repeats.' },
  { path: '/endgames', title: 'Endgame trainer', description: 'Play out 52 essential endgames against Stockfish, with a warning when a move gives away the win or the draw.' },
  { path: '/analysis', title: 'Analysis board', description: 'Set up any position or paste a FEN and get the best move from Stockfish.' },
  { path: '/coordinates', title: 'Coordinates trainer', description: 'A 30-second drill for learning square names.' },
];

const intro = `# Chess Reinforced

> A free website for learning chess: interactive lessons, guides, puzzles from real games, annotated famous games, and an engine to play against. No account needed.

Moves are written in standard algebraic notation and positions in FEN.`;

/** The index, in the format described at llmstxt.org. */
export function llmsIndex(): string {
  return [
    intro,
    `Every page listed under Guides, Lessons, Famous games and Puzzle sets has a Markdown version, linked here. Remove \`.md\` from the address for the interactive page, and link people to that one. All of the text in one file: ${absoluteUrl('/llms-full.txt')}`,
    ...textPages.map(
      (s) =>
        `## ${s.section}\n\n` +
        s.pages.map((p) => `- [${p.title}](${absoluteUrl(`${p.path}.md`)}): ${p.description}`).join('\n')
    ),
    `## Tools\n\n${tools.map((t) => `- [${t.title}](${absoluteUrl(t.path)}): ${t.description}`).join('\n')}`,
  ].join('\n\n') + '\n';
}

export const llmsFull = (): string => [intro, ...allTextPages.map((p) => p.text())].join('\n\n---\n\n');
