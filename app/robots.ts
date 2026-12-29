import type { MetadataRoute } from 'next';
import { absoluteUrl } from '@/lib/site';

/**
 * Served at /robots.txt. Everything public may be crawled, by search engines and
 * AI assistants alike (see /llms.txt). Personal pages are kept out of results with
 * a `noindex` tag, not here: a crawler has to be let in to see that tag.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: '*', allow: '/', disallow: '/api/' },
    sitemap: absoluteUrl('/sitemap.xml'),
  };
}
