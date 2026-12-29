import { NextResponse } from 'next/server';
import { getDueReviews, countDueReviews } from '@/lib/puzzles/repository';
import { getViewerId } from '@/lib/viewer';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  try {
    const params = new URL(request.url).searchParams;
    const countParam = Number.parseInt(params.get('count') ?? '', 10);
    const count = Number.isFinite(countParam) ? countParam : 20;

    const userId = await getViewerId();

    const [due, puzzles] = await Promise.all([
      countDueReviews(userId),
      getDueReviews(userId, count),
    ]);

    return NextResponse.json(
      { due, puzzles },
      { headers: { 'Cache-Control': 'no-store' } }
    );
  } catch (error) {
    console.error('GET /api/puzzles/review failed:', error);
    return NextResponse.json({ error: 'Failed to load reviews' }, { status: 500 });
  }
}
