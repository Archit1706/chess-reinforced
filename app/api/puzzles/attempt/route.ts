import { NextResponse } from 'next/server';
import { recordAttempt } from '@/lib/puzzles/repository';
import { ensureViewerId } from '@/lib/viewer';
import { boundedInt, saveId, savedAt } from '@/lib/input';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

interface AttemptBody {
  puzzleId?: unknown;
  solved?: unknown;
  timeSpent?: unknown;
  hintsUsed?: unknown;
  id?: unknown;
  at?: unknown;
}

export async function POST(request: Request) {
  try {
    // `?? {}` covers a literal `null` body, which parses successfully.
    const body = ((await request.json().catch(() => null)) ?? {}) as AttemptBody;

    if (typeof body.puzzleId !== 'string' || typeof body.solved !== 'boolean') {
      return NextResponse.json(
        { error: 'puzzleId (string) and solved (boolean) are required' },
        { status: 400 }
      );
    }

    const result = await recordAttempt({
      puzzleId: body.puzzleId,
      solved: body.solved,
      timeSpent: boundedInt(body.timeSpent, 24 * 60 * 60),
      hintsUsed: boundedInt(body.hintsUsed, 100),
      id: saveId(body.id),
      at: savedAt(body.at),
      userId: await ensureViewerId(),
    });

    return NextResponse.json(result);
  } catch (error) {
    console.error('POST /api/puzzles/attempt failed:', error);
    return NextResponse.json({ error: 'Failed to record attempt' }, { status: 500 });
  }
}
