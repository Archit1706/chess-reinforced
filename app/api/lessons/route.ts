import { NextResponse } from 'next/server';
import { getModulesWithProgress } from '@/lib/lessons/repository';
import { getViewerId } from '@/lib/viewer';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const userId = await getViewerId();
    const modules = await getModulesWithProgress(userId);
    return NextResponse.json(modules, { headers: { 'Cache-Control': 'no-store' } });
  } catch (error) {
    console.error('GET /api/lessons failed:', error);
    return NextResponse.json({ error: 'Failed to load lessons' }, { status: 500 });
  }
}
