import { catalog, lessonPath } from '@/lib/lessons/catalog';
import type { OfflineBundle } from '@/lib/offline/client';
import { popularPuzzles } from '@/lib/puzzles/collections';

export const dynamic = 'force-static';

/** What the browser keeps for offline use besides pages. Built with the site. */
export function GET() {
  const bundle: OfflineBundle = {
    lessons: catalog.flatMap((m) =>
      m.lessons.map((l) => ({ path: lessonPath(m.slug, l.slug), title: l.title }))
    ),
    puzzles: popularPuzzles(400),
  };
  return Response.json(bundle);
}
