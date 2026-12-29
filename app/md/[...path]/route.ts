import { absoluteUrl } from '@/lib/site';
import { allTextPages } from '@/lib/text-export';

/** Markdown twin of a content page. next.config.js rewrites `<page>.md` to here. */
export const dynamic = 'force-static';
export const dynamicParams = false;

export const generateStaticParams = () =>
  allTextPages.map((p) => ({ path: p.path.slice(1).split('/') }));

export async function GET(_: Request, { params }: { params: Promise<{ path: string[] }> }) {
  const path = `/${(await params).path.join('/')}`;
  const page = allTextPages.find((p) => p.path === path);
  if (!page) return new Response('Not found', { status: 404 });
  return new Response(page.text(), {
    headers: {
      'Content-Type': 'text/markdown; charset=utf-8',
      // Search engines should rank the real page, not this copy.
      Link: `<${absoluteUrl(path)}>; rel="canonical"`,
    },
  });
}
