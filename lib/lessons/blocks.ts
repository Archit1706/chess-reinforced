/**
 * Parsers for the fenced ```chess and ```quiz blocks used in lesson markdown.
 * Pure (no React) so the renderer and the content tests share one definition.
 */
import type { QuizConfig } from '@/components/lessons/QuizBlock';

export interface ChessBlockConfig {
  interactive?: boolean;
  respond?: boolean;
  fen?: string;
  moves?: string[];
  solution?: string[];
  hint?: string;
  success?: string;
  goal?: string;
  autoPlay?: boolean;
  flip?: boolean;
  caption?: string;
}

export function parseChessBlock(body: string): ChessBlockConfig {
  const cfg: ChessBlockConfig = {};
  for (const line of body.split('\n')) {
    const idx = line.indexOf(':');
    if (idx === -1) continue;
    const key = line.slice(0, idx).trim().toLowerCase();
    const val = line.slice(idx + 1).trim();
    if (!val) continue;
    if (key === 'fen') cfg.fen = val;
    else if (key === 'mode') cfg.interactive = val.toLowerCase() === 'interactive';
    else if (key === 'moves') cfg.moves = val.split(/\s+/).filter(Boolean);
    else if (key === 'solution') cfg.solution = val.split(/\s+/).filter(Boolean);
    else if (key === 'hint') cfg.hint = val;
    else if (key === 'success') cfg.success = val;
    else if (key === 'goal') cfg.goal = val;
    else if (key === 'autoplay') cfg.autoPlay = val.toLowerCase() === 'true';
    else if (key === 'respond') cfg.respond = val.toLowerCase() === 'true';
    else if (key === 'flip') cfg.flip = val.toLowerCase() === 'true';
    else if (key === 'caption') cfg.caption = val;
  }
  return cfg;
}

/**
 * Parse a ```quiz block:
 *   question: What does a pin do?
 *   option: Freezes a piece against a more valuable one behind it
 *   option: Wins a pawn on the spot
 *   answer: 1              # 1-based index, or a letter (a/b/c)
 *   explain: A pin immobilizes a piece because moving it loses material.
 */
export function parseQuizBlock(body: string): QuizConfig | null {
  const options: string[] = [];
  let question = '';
  let explain: string | undefined;
  let answerRaw = '';
  for (const line of body.split('\n')) {
    const idx = line.indexOf(':');
    if (idx === -1) continue;
    const key = line.slice(0, idx).trim().toLowerCase();
    const val = line.slice(idx + 1).trim();
    if (!val) continue;
    if (key === 'question') question = val;
    else if (key === 'option') options.push(val);
    else if (key === 'answer') answerRaw = val;
    else if (key === 'explain') explain = val;
  }
  if (!question || options.length < 2 || !answerRaw) return null;
  const answer = /^\d+$/.test(answerRaw)
    ? parseInt(answerRaw, 10) - 1 // 1-based number
    : answerRaw.toLowerCase().charCodeAt(0) - 97; // letter a/b/c…
  if (answer < 0 || answer >= options.length) return null;
  return { question, options, answer, explain };
}
