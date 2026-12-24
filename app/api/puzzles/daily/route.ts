import { NextResponse } from 'next/server';
import { getDailyPuzzle } from '@/lib/puzzles/repository';
import { secondsUntilUtcMidnight } from '@/lib/input';

// Prisma needs the Node runtime; the daily puzzle is date-dependent so it must
// not be statically cached at build time.
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const puzzle = await getDailyPuzzle();
    if (!puzzle) {
      return NextResponse.json(
        { error: 'No puzzles available. Run `npm run db:seed`.' },
        { status: 404 }
      );
    }
    // Deterministic per date, so cache it, but never past the day it belongs to.
    const maxAge = Math.min(3600, secondsUntilUtcMidnight());
    return NextResponse.json(puzzle, {
      headers: { 'Cache-Control': `public, max-age=${maxAge}, s-maxage=${maxAge}` },
    });
  } catch (error) {
    console.error('GET /api/puzzles/daily failed:', error);
    return NextResponse.json({ error: 'Failed to load daily puzzle' }, { status: 500 });
  }
}
