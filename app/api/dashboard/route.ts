import { NextResponse } from 'next/server';
import { getDashboardData } from '@/lib/dashboard/repository';
import { getViewerId } from '@/lib/viewer';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const userId = await getViewerId();
    const data = await getDashboardData(userId);
    return NextResponse.json(data, { headers: { 'Cache-Control': 'no-store' } });
  } catch (error) {
    console.error('GET /api/dashboard failed:', error);
    return NextResponse.json({ error: 'Failed to load dashboard' }, { status: 500 });
  }
}
