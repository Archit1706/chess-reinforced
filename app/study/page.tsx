import Link from 'next/link';
import { SiteFooter } from '@/components/layout/SiteFooter';
import { JsonLd } from '@/components/seo/JsonLd';
import { studyGames, resultLabel } from '@/lib/famous-games/catalog';
import { breadcrumbLd, pageMetadata } from '@/lib/seo';
import { absoluteUrl } from '@/lib/site';

export const metadata = pageMetadata({
  title: 'Famous Chess Games to Study and Replay',
  description:
    'Replay the most famous chess games move by move: the Opera Game, the Immortal Game, Fischer’s Game of the Century and more, with the key moments explained.',
  path: '/study',
});

export default function StudyPage() {
  return (
    <>
      <JsonLd
        graph={[
          breadcrumbLd([
            { name: 'Home', path: '/' },
            { name: 'Famous games', path: '/study' },
          ]),
          {
            '@type': 'ItemList',
            itemListElement: studyGames.map((g, i) => ({
              '@type': 'ListItem',
              position: i + 1,
              name: g.name,
              url: absoluteUrl(`/study/${g.id}`),
            })),
          },
        ]}
      />
      <div className="container mx-auto max-w-5xl px-4 py-8 sm:py-12">
        <h1 className="text-4xl font-extrabold sm:text-6xl">Famous chess games</h1>
        <p className="mt-4 max-w-[60ch] text-lg text-muted-foreground">
          Replay them one move at a time and stop at the moments that made them famous. Easiest to
          follow first.
        </p>

        <ol className="mt-10 border-t-2 border-foreground">
          {studyGames.map((g) => (
            <li key={g.id} className="border-b border-border">
              <Link
                href={`/study/${g.id}`}
                className="group grid gap-x-8 gap-y-2 py-6 sm:grid-cols-[5rem_1fr]"
              >
                <span className="font-display text-xl font-bold text-primary-600 dark:text-primary-300">
                  {g.year}
                </span>
                <span>
                  <span className="block font-display text-2xl font-bold tracking-[-0.03em] decoration-signal decoration-4 underline-offset-8 group-hover:underline">
                    {g.name}
                  </span>
                  <span className="mt-1 block text-sm font-medium">
                    {g.white} vs {g.black}, {g.event}. {resultLabel(g.result)}.
                  </span>
                  <span className="mt-2 block max-w-[65ch] text-muted-foreground">
                    {g.description}
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ol>
      </div>
      <SiteFooter />
    </>
  );
}
