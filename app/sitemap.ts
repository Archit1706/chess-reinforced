import type { MetadataRoute } from 'next';
import { endgames } from '@/prisma/content/endgames';
import { endgamePath } from '@/lib/endgames/catalog';
import { guidePath, guides } from '@/lib/guides';
import { catalog, lessonPath } from '@/lib/lessons/catalog';
import { studyGames } from '@/lib/famous-games/catalog';
import { openingPath, openings } from '@/lib/openings/lines';
import { absoluteUrl } from '@/lib/site';
import { puzzleThemes } from '@/prisma/content/puzzle-themes';

/**
 * Served at /sitemap.xml: every page worth finding, taken from the content files so
 * new ones appear by themselves. `lastModified` is given only where a real date is
 * kept, since search engines stop trusting dates that change on every build.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const pages = [
    '/', '/lessons', '/guides', '/puzzles', '/play', '/two-player', '/openings', '/openings/timed', '/openings/mine', '/endgames', '/study', '/analysis', '/coordinates',
    ...catalog.flatMap((m) => m.lessons.map((l) => lessonPath(m.slug, l.slug))),
    ...puzzleThemes.map((t) => `/puzzles/${t.slug}`),
    ...openings.map((o) => openingPath(o.slug)),
    ...endgames.map((e) => endgamePath(e.slug)),
    ...studyGames.map((g) => `/study/${g.id}`),
  ];
  return [
    ...pages.map((path) => ({ url: absoluteUrl(path) })),
    ...guides.map((g) => ({ url: absoluteUrl(guidePath(g.slug)), lastModified: g.updated })),
  ];
}
