import { existsSync, readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { currentLink, footerColumns, mainLinks, moreLinks } from '@/lib/site-links';

/** Pages at a fixed address; the others are listed on their section's page. */
function fixedPages(dir = 'app', path = ''): string[] {
  const below = readdirSync(dir, { withFileTypes: true })
    .filter((e) => e.isDirectory() && !e.name.startsWith('['))
    .flatMap((e) => fixedPages(`${dir}/${e.name}`, `${path}/${e.name}`));
  return existsSync(`${dir}/page.tsx`) ? [path || '/', ...below] : below;
}

describe('menu and footer', () => {
  const footer = footerColumns.flatMap((c) => c.links.map((l) => l.href));
  const menu = [...mainLinks, ...moreLinks].map((l) => l.href);
  // The logo leads home, and /offline is only shown without a connection.
  const pages = fixedPages().filter((p) => p !== '/' && p !== '/offline');

  it('link to every page', () => {
    expect(pages.length).toBeGreaterThan(12);
    expect(pages.filter((p) => !footer.includes(p))).toEqual([]);
    // Settings has its own button.
    expect(pages.filter((p) => !menu.includes(p))).toEqual(['/settings']);
  });

  it('list nothing twice', () => {
    expect(new Set(menu).size).toBe(menu.length);
    expect(new Set(footer).size).toBe(footer.length);
  });

  it('mark one entry as current', () => {
    expect(currentLink('/openings/practice')).toBe('/openings/practice');
    expect(currentLink('/openings/scotch-game')).toBe('/openings');
    expect(currentLink('/games/abc')).toBe('/games');
    expect(currentLink('/')).toBeUndefined();
    expect(currentLink('/playground')).toBeUndefined();
  });
});
