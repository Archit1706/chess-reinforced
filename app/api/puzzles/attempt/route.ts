import { NextResponse } from 'next/server';
import { recordAttempt } from '@/lib/puzzles/repository';
import { getOrCreateCurrentUser } from '@/lib/auth';
import { boundedInt } from '@/lib/input';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

interface AttemptBody {
  puzzleId?: unknown;
  solved?: unknown;
  timeSpent?: unknown;
  hintsUsed?: unknown;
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

    // Attribute to the signed-in user when available; otherwise the guest.
    const user = await getOrCreateCurrentUser();

    const result = await recordAttempt({
      puzzleId: body.puzzleId,
      solved: body.solved,
      timeSpent: boundedInt(body.timeSpent, 24 * 60 * 60),
      hintsUsed: boundedInt(body.hintsUsed, 100),
      userId: user?.id,
    });

    return NextResponse.json(result);
  } catch (error) {
    console.error('POST /api/puzzles/attempt failed:', error);
    return NextResponse.json({ error: 'Failed to record attempt' }, { status: 500 });
  }
}
