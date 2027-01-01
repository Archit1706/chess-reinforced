import { NextRequest, NextResponse } from 'next/server';
import { parseOpenings, syncOwnOpenings } from '@/lib/openings/own-repository';
import { getSignedInUser } from '@/lib/viewer';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const TABLE_MISSING = 'P2021';

/** Send openings changed in this browser, get back all of the account's. */
export async function POST(req: NextRequest) {
  try {
    const body = (await req.json().catch(() => null)) as { owner?: unknown; openings?: unknown } | null;
    if (!body || !Array.isArray(body.openings)) {
      return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 });
    }
    const user = await getSignedInUser();
    if (!user) return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
    // Another tab may have switched accounts since this page loaded.
    if (body.owner !== user.id) {
      return NextResponse.json({ error: 'Signed in as someone else' }, { status: 409 });
    }
    const openings = await syncOwnOpenings(user.id, parseOpenings(body.openings));
    return NextResponse.json({ openings }, { headers: { 'Cache-Control': 'no-store' } });
  } catch (error) {
    if ((error as { code?: string }).code === TABLE_MISSING) {
      console.warn('Own openings are not synced: run `npm run db:push` to add its table.');
      return NextResponse.json({ error: 'Not set up yet' }, { status: 503 });
    }
    console.error('POST /api/openings/own failed:', error);
    return NextResponse.json({ error: 'Failed to sync your openings' }, { status: 500 });
  }
}
