import { NextResponse } from 'next/server';
import { getToday } from '@/lib/today/repository';
import { getViewerId } from '@/lib/viewer';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/** What is left to do today, for the home page. */
export async function GET() {
  try {
    const data = await getToday(await getViewerId());
    return NextResponse.json(data, { headers: { 'Cache-Control': 'no-store' } });
  } catch (error) {
    console.error('GET /api/today failed:', error);
    return NextResponse.json({ error: 'Failed to load today' }, { status: 500 });
  }
}
