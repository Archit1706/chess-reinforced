import { NextResponse } from 'next/server';
import { getLessonBySlug } from '@/lib/lessons/repository';
import { getViewerId } from '@/lib/viewer';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ lesson: string }> }
) {
  try {
    const userId = await getViewerId();
    const lesson = await getLessonBySlug((await params).lesson, userId);
    if (!lesson) {
      return NextResponse.json({ error: 'Lesson not found' }, { status: 404 });
    }
    return NextResponse.json(lesson, { headers: { 'Cache-Control': 'no-store' } });
  } catch (error) {
    console.error('GET /api/lessons/[lesson] failed:', error);
    return NextResponse.json({ error: 'Failed to load lesson' }, { status: 500 });
  }
}
