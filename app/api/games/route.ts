import { OPPONENT_IDS, opponentType } from '@/lib/opponents/cast';
import { NextRequest, NextResponse } from 'next/server';
import { getGames, getGamesWithMoves, saveGame } from '@/lib/games/repository';
import { saveId, savedAt } from '@/lib/input';
import { ensureViewerId, getViewerId } from '@/lib/viewer';
import type { SaveGameInput } from '@/lib/games/types';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

// Saved-game input bounds — guards against pathological payloads.
const MAX_PGN_BYTES = 64 * 1024; // 64 KB is plenty for any realistic chess game
const MAX_OPENING_LEN = 120;
const ALLOWED_RESULTS = new Set(['1-0', '0-1', '1/2-1/2', '*']);
const ALLOWED_COLORS = new Set(['w', 'b', 'white', 'black']);
const ALLOWED_OPPONENT_TYPES = new Set(['computer', 'puzzle', 'human', ...OPPONENT_IDS.map(opponentType)]);

function clampString(value: unknown, max: number): string | null {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  if (!trimmed) return null;
  return trimmed.slice(0, max);
}

/** List the current user's (or guest's) most recent games, with `?moves=1` including the PGN. */
export async function GET(req: NextRequest) {
  try {
    const userId = await getViewerId();
    const withMoves = req.nextUrl.searchParams.get('moves') === '1';
    const games = await (withMoves ? getGamesWithMoves(userId) : getGames(userId));
    return NextResponse.json(games, { headers: { 'Cache-Control': 'no-store' } });
  } catch (error) {
    console.error('GET /api/games failed:', error);
    return NextResponse.json({ error: 'Failed to load games' }, { status: 500 });
  }
}

/** Persist a finished game. Validated to bound payload size and whitelist enums. */
export async function POST(req: NextRequest) {
  try {
    const body = (await req.json().catch(() => null)) as (Partial<SaveGameInput> & { id?: unknown; at?: unknown }) | null;
    if (!body) {
      return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 });
    }

    const pgn = clampString(body.pgn, MAX_PGN_BYTES);
    const result = clampString(body.result, 8);
    const playerColor = clampString(body.playerColor, 8);

    if (!pgn || !result || !playerColor) {
      return NextResponse.json({ error: 'Missing pgn/result/playerColor' }, { status: 400 });
    }
    if (!ALLOWED_RESULTS.has(result)) {
      return NextResponse.json({ error: 'Invalid result' }, { status: 400 });
    }
    if (!ALLOWED_COLORS.has(playerColor)) {
      return NextResponse.json({ error: 'Invalid playerColor' }, { status: 400 });
    }

    const type = clampString(body.opponentType, 32) ?? 'computer';
    if (!ALLOWED_OPPONENT_TYPES.has(type)) {
      return NextResponse.json({ error: 'Invalid opponentType' }, { status: 400 });
    }

    const rawElo = typeof body.opponentElo === 'number' ? body.opponentElo : null;
    const opponentElo =
      rawElo != null && Number.isFinite(rawElo)
        ? Math.max(100, Math.min(3500, Math.round(rawElo)))
        : null;

    const userId = await ensureViewerId();

    const id = await saveGame(userId, {
      id: saveId(body.id),
      createdAt: savedAt(body.at),
      pgn,
      result,
      playerColor,
      opponentType: type,
      opponentElo,
      openingName: clampString(body.openingName, MAX_OPENING_LEN),
      openingEco: clampString(body.openingEco, 8),
    });

    return NextResponse.json({ id }, { status: 201 });
  } catch (error) {
    console.error('POST /api/games failed:', error);
    return NextResponse.json({ error: 'Failed to save game' }, { status: 500 });
  }
}
