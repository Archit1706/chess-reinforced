/**
 * What search engines and AI crawlers depend on: every content page has its own
 * title and description at a sensible length, and every internal link resolves.
 */
import { existsSync, readFileSync } from 'node:fs';
import { Chess } from 'chess.js';
import { describe, expect, it } from 'vitest';
import sitemap from '@/app/sitemap';
import manifest from '@/app/manifest';
import { findGuide, glossaryTerms, guides } from '@/lib/guides';
import { studyGames } from '@/lib/famous-games/catalog';
import { catalog, findLesson, lessonPath, lessonSeoFor } from '@/lib/lessons/catalog';
import { numberedLine } from '@/lib/lessons/line';
import { withProgress } from '@/lib/lessons/progress';
import { puzzlesForTheme } from '@/lib/puzzles/collections';
import { SITE_URL } from '@/lib/site';
import { allTextPages, llmsFull, llmsIndex, toPlainMarkdown } from '@/lib/text-export';
import { OPPONENTS } from '@/lib/opponents/cast';
import { endgames } from '@/prisma/content/endgames';
import { openings } from '@/prisma/content/openings';
import { puzzleThemes } from '@/prisma/content/puzzle-themes';

const paths = sitemap().map((p) => p.url.slice(SITE_URL.length) || '/');
const lessons = catalog.flatMap((m) => m.lessons.map((l) => ({ ...l, module: m.slug })));

const entries = [
  ...lessons.map((l) => ({ path: lessonPath(l.module, l.slug), ...lessonSeoFor(l.slug) })),
  ...guides.map((g) => ({ path: `/guides/${g.slug}`, title: g.seoTitle, description: g.description })),
  ...openings.map((o) => ({ path: `/openings/${o.slug}`, title: o.title, description: o.description })),
  ...endgames.map((e) => ({ path: `/endgames/${e.slug}`, title: e.title, description: e.description })),
  ...studyGames.map((g) => ({ path: `/study/${g.id}`, title: g.title, description: g.description })),
  ...puzzleThemes.map((t) => ({ path: `/puzzles/${t.slug}`, title: t.title, description: t.description })),
];

describe('search titles and descriptions', () => {
  it.each(entries.map((e) => [e.path, e] as const))('%s', (path, e) => {
    expect(e.title.length, e.title).toBeGreaterThan(14);
    expect(e.title.length, e.title).toBeLessThanOrEqual(52);
    expect(e.description.length, e.description).toBeGreaterThanOrEqual(100);
    expect(e.description.length, e.description).toBeLessThanOrEqual(160);
    expect(paths).toContain(path);
  });

  it('never repeat', () => {
    for (const key of ['title', 'description', 'path'] as const) {
      const values = entries.map((e) => e[key]);
      expect(new Set(values).size).toBe(values.length);
    }
  });
});

describe('internal links', () => {
  const linked = [
    ...guides.flatMap((g) => Array.from(g.content.matchAll(/\]\((\/[^)]*)\)/g), (m) => m[1])),
    ...puzzleThemes.map((t) => t.learn.href),
    ...openings.map((o) => o.learn.href),
    ...endgames.map((e) => e.learn.href),
    ...OPPONENTS.map((o) => o.learn.href),
    ...['components/layout/SiteFooter.tsx', 'components/landing/Landing.tsx', 'components/landing/Scoresheet.tsx', 'app/play/layout.tsx',
      'app/analysis/layout.tsx', 'app/coordinates/layout.tsx', 'app/two-player/layout.tsx', 'app/openings/timed/page.tsx', 'app/openings/mine/page.tsx',
    ].flatMap((f) => Array.from(readFileSync(f, 'utf8').matchAll(/href(?:=|: )["'](\/[^"']*)["']/g), (m) => m[1])),
  ];

  it('all lead to a page', () => {
    expect(linked.length).toBeGreaterThan(60);
    // Personal pages exist but are deliberately not in the sitemap.
    const known = new Set([...paths, '/dashboard', '/games', '/settings', '/openings/practice', '/games/check']);
    expect(linked.filter((href) => !known.has(href))).toEqual([]);
  });

  it('related guides exist', () => {
    for (const g of guides) {
      expect(g.related).not.toContain(g.slug);
      for (const r of g.related) expect(findGuide(r), r).not.toBeNull();
    }
  });
});

describe('text versions', () => {
  it('cover every page with real content and leave no board syntax behind', () => {
    expect(allTextPages.map((p) => p.path).sort()).toEqual(entries.map((e) => e.path).sort());
    for (const p of allTextPages) {
      const text = p.text();
      expect(text.length, p.path).toBeGreaterThan(500);
      expect(text, p.path).not.toContain('```');
      expect(text, p.path).not.toContain('](/');
    }
  });

  it('write boards out as positions, moves and answers', () => {
    const text = toPlainMarkdown('```chess\nmode: interactive\nfen: 6k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1\nsolution: Rd8#\n```');
    expect(text).toContain('Position (FEN): 6k1/5ppp');
    expect(text).toContain('Answer: Rd8#');
  });

  it('are indexed in llms.txt', () => {
    const index = llmsIndex();
    for (const p of allTextPages) expect(index).toContain(`${SITE_URL}${p.path}.md`);
    expect(llmsFull()).toContain('# How to play chess');
  });
});

describe('study notes', () => {
  it.each(studyGames.map((g) => [g.id, g] as const))('%s points at moves that were played', (_id, g) => {
    const game = new Chess();
    game.loadPgn(g.pgn);
    const history = game.history();
    for (const { move } of g.moments) {
      const [, n, dots, san] = move.match(/^(\d+)(\.{1,3})(.+)$/)!;
      expect(history[(Number(n) - 1) * 2 + (dots === '...' ? 1 : 0)], move).toBe(san);
    }
    if (/#/.test(g.pgn)) expect(game.isCheckmate()).toBe(true);
  });
});

describe('puzzle sets', () => {
  it.each(puzzleThemes.map((t) => [t.slug, t] as const))('%s has a full set with answers', (_slug, t) => {
    const set = puzzlesForTheme(t.theme);
    expect(set.length).toBeGreaterThanOrEqual(15);
    for (const p of set) {
      expect(p.answer.split(' ').length, p.id).toBe(p.moves.length);
      if (t.theme.startsWith('mateIn')) expect(p.answer).toMatch(/#$/);
    }
    expect(set.map((p) => p.rating)).toEqual(set.map((p) => p.rating).sort((a, b) => a - b));
  });
});

describe('helpers', () => {
  it('numbers lines for either side', () => {
    expect(numberedLine(undefined, ['e4', 'e7e5', 'Nf3'])).toEqual(['1.e4', 'e5', '2.Nf3']);
    expect(numberedLine('4k3/8/8/8/8/8/4R3/4K3 b - - 0 1', ['Kd7', 'Re3'])).toEqual(['1...Kd7', '2.Re3']);
  });

  it('adds completion marks without touching the catalog', () => {
    const merged = withProgress(catalog, [lessons[0].slug]);
    expect(merged[0].completedCount).toBe(1);
    expect(catalog[0].completedCount).toBe(0);
    expect(withProgress(catalog, null)).toBe(catalog);
  });

  it('drops the title repeated at the top of a lesson', () => {
    for (const l of lessons) expect(findLesson(l.slug)!.content).not.toMatch(/^\s*# /);
  });

  it('reads the glossary', () => {
    const terms = glossaryTerms(findGuide('chess-terms')!.content);
    expect(terms.length).toBeGreaterThanOrEqual(50);
    for (const t of terms) expect(t.meaning).not.toContain('](');
  });

  it('ships every icon the manifest names', () => {
    for (const icon of manifest().icons ?? []) expect(existsSync(`public${icon.src}`), icon.src).toBe(true);
  });
});
