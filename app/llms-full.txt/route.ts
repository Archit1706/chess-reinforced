import { llmsFull } from '@/lib/text-export';

export const dynamic = 'force-static';

export function GET() {
  return new Response(llmsFull(), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
