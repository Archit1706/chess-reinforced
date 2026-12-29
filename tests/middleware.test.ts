import { describe, expect, it } from 'vitest';
import { config } from '@/middleware';

describe('middleware matcher', () => {
  const runs = (path: string) => config.matcher.some((m) => new RegExp(`^${m}$`).test(path));

  it('covers the API, where the session is read', () => {
    expect(runs('/api/user')).toBe(true);
    expect(runs('/api/lessons/forks/complete')).toBe(true);
  });

  it('never runs on pages, so crawlers are not redirected to Clerk', () => {
    for (const path of ['/', '/lessons', '/lessons/basic-tactics/forks', '/guides', '/sitemap.xml']) {
      expect(runs(path), path).toBe(false);
    }
  });
});
