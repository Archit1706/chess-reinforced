import Link from 'next/link';
import { SiteFooter } from '@/components/layout/SiteFooter';
import { JsonLd } from '@/components/seo/JsonLd';
import { GUIDE_GROUPS, guidePath, guides } from '@/lib/guides';
import { breadcrumbLd, pageMetadata } from '@/lib/seo';
import { absoluteUrl } from '@/lib/site';

export const metadata = pageMetadata({
  title: 'Chess Guides: Rules, Openings and How to Improve',
  description:
    'Clear answers to common chess questions: how to play, how to set up the board, the best openings for beginners, fast checkmates, ratings and more.',
  path: '/guides',
});

export default function GuidesPage() {
  return (
    <>
      <JsonLd
        graph={[
          breadcrumbLd([
            { name: 'Home', path: '/' },
            { name: 'Guides', path: '/guides' },
          ]),
          {
            '@type': 'ItemList',
            itemListElement: guides.map((g, i) => ({
              '@type': 'ListItem',
              position: i + 1,
              name: g.title,
              url: absoluteUrl(guidePath(g.slug)),
            })),
          },
        ]}
      />
      <div className="container mx-auto max-w-5xl px-4 py-8 sm:py-12">
        <h1 className="text-4xl font-extrabold sm:text-6xl">Chess guides</h1>
        <p className="mt-4 max-w-[55ch] text-lg text-muted-foreground">
          Short answers to the questions everyone asks, with boards you can try them on. For a full
          course from the start, take the{' '}
          <Link href="/lessons" className="font-medium text-foreground underline underline-offset-4">
            lessons
          </Link>
          .
        </p>
        {GUIDE_GROUPS.map((group) => (
          <section key={group} className="mt-12 grid gap-x-8 gap-y-3 border-t-2 border-foreground pt-5 md:grid-cols-[12rem_1fr]">
            <h2 className="text-2xl font-bold">{group}</h2>
            <ul>
              {guides
                .filter((g) => g.group === group)
                .map((g) => (
                  <li key={g.slug} className="border-b border-border last:border-0">
                    <Link href={guidePath(g.slug)} className="group block py-4 md:first:pt-1">
                      <span className="font-display text-xl font-bold tracking-[-0.03em] decoration-signal decoration-4 underline-offset-8 group-hover:underline">
                        {g.title}
                      </span>
                      <span className="mt-1.5 block max-w-[65ch] text-muted-foreground">{g.description}</span>
                    </Link>
                  </li>
                ))}
            </ul>
          </section>
        ))}
      </div>
      <SiteFooter />
    </>
  );
}
