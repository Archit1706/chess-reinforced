import { NextRequest, NextResponse } from 'next/server';
import { parseLines, syncOpenings } from '@/lib/openings/repository';
import { getSignedInUser } from '@/lib/viewer';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const TABLE_MISSING = 'P2021';

/** Send lines practised in this browser, get back everything the account knows. */
export async function POST(req: NextRequest) {
  try {
    const body = (await req.json().catch(() => null)) as { owner?: unknown; lines?: unknown } | null;
    if (!body || !Array.isArray(body.lines)) {
      return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 });
    }
    const user = await getSignedInUser();
    if (!user) return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
    // Another tab may have switched accounts since this page loaded.
    if (body.owner !== user.id) {
      return NextResponse.json({ error: 'Signed in as someone else' }, { status: 409 });
    }
    const lines = await syncOpenings(user.id, parseLines(body.lines));
    return NextResponse.json({ lines }, { headers: { 'Cache-Control': 'no-store' } });
  } catch (error) {
    if ((error as { code?: string }).code === TABLE_MISSING) {
      console.warn('Opening progress is not synced: run `npm run db:push` to add its table.');
      return NextResponse.json({ error: 'Not set up yet' }, { status: 503 });
    }
    console.error('POST /api/openings failed:', error);
    return NextResponse.json({ error: 'Failed to sync openings' }, { status: 500 });
  }
}
