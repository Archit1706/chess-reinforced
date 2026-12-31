import { Chess } from 'chess.js';
import { getLocalBestMove } from '@/lib/local-engine';
import type { Reply } from '@/lib/openings/verdict';
import { analyzePosition, initEngine } from '@/lib/stockfish';

const QUICK = { depth: 18, maxMs: 1200 };
/** Before the reader is told a result is gone. Pawn breakthroughs need the extra depth. */
const DEEP = { depth: 26, maxMs: 3500 };
const known = new Map<string, Reply>();

async function search(fen: string, { depth, maxMs }: typeof QUICK): Promise<Reply | null> {
  const { bestMove, evaluation, mate, pv } = await analyzePosition(fen, depth, 1, maxMs);
  return bestMove && pv.length > 0 ? { cp: evaluation, mate, pv } : null;
}

/**
 * The engine's view and best move. An answer that `expected` turns down is checked with a longer
 * search. Null when Stockfish can't run in this browser.
 */
export async function consult(fen: string, expected: (reply: Reply) => boolean): Promise<Reply | null> {
  const seen = known.get(fen);
  if (seen) return seen;
  if (!(await initEngine())) return null;
  let reply = await search(fen, QUICK);
  if (reply && !expected(reply)) reply = (await search(fen, DEEP)) ?? reply;
  if (reply) known.set(fen, reply);
  return reply;
}

/** A move from the small built-in engine, so the drill goes on without Stockfish. */
export function fallbackMove(fen: string): string | null {
  const move = getLocalBestMove(fen, 2000);
  if (move) return move;
  const any = new Chess(fen).moves({ verbose: true })[0];
  return any ? any.lan : null;
}
