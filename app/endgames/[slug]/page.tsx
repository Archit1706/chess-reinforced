import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { EndgameTrainer } from '@/components/endgames/EndgameTrainer';
import { SiteFooter } from '@/components/layout/SiteFooter';
import { Breadcrumbs } from '@/components/seo/Breadcrumbs';
import { JsonLd } from '@/components/seo/JsonLd';
import { drillPositions, endgamePath, endgameRefs, findEndgame } from '@/lib/endgames/catalog';
import { targetLabel } from '@/lib/lessons/playout';
import { breadcrumbLd, pageMetadata, publisherRef } from '@/lib/seo';
import { absoluteUrl } from '@/lib/site';
import { endgames } from '@/prisma/content/endgames';

type Params = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export const generateStaticParams = () => endgames.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const endgame = findEndgame((await params).slug);
  if (!endgame) return {};
  const path = endgamePath(endgame.slug);
  return pageMetadata({
    title: endgame.title,
    description: endgame.description,
    path,
    image: `/og/endgames/${endgame.slug}`,
    markdown: `${path}.md`,
  });
}

export default async function EndgamePage({ params }: Params) {
  const endgame = findEndgame((await params).slug);
  if (!endgame) notFound();

  const positions = drillPositions(endgame);
  const path = endgamePath(endgame.slug);
  const crumbs = [
    { name: 'Endgames', path: '/endgames' },
    { name: endgame.name, path },
  ];

  return (
    <>
      <JsonLd
        graph={[
          breadcrumbLd(crumbs),
          {
            '@type': 'LearningResource',
            name: endgame.title,
            description: endgame.description,
            url: absoluteUrl(path),
            learningResourceType: 'Interactive exercise',
            about: { '@type': 'Thing', name: endgame.name },
            inLanguage: 'en',
            isAccessibleForFree: true,
            publisher: publisherRef,
          },
        ]}
      />
      <div className="container mx-auto px-4 pt-6 [--stage-chrome:16rem]">
        <Breadcrumbs crumbs={crumbs} />
        <h1 className="mb-4 text-2xl font-extrabold sm:text-4xl">{endgame.name}</h1>
        <EndgameTrainer key={endgame.slug} positions={positions} all={endgameRefs} />
      </div>

      <div className="container mx-auto mt-14 grid max-w-6xl gap-12 border-t border-border px-4 pt-12 lg:grid-cols-2 lg:gap-16">
        <div>
          <h2 className="text-2xl font-bold sm:text-3xl">How it is done</h2>
          <p className="mt-5 leading-relaxed">{endgame.intro}</p>
          <ol className="mt-4 list-decimal space-y-2 pl-5 leading-relaxed">
            {endgame.steps.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
          <p className="mt-5">
            <Link
              href={endgame.learn.href}
              className="font-medium text-primary-600 underline decoration-1 underline-offset-4 hover:decoration-2 dark:text-primary-300"
            >
              {endgame.learn.label}
            </Link>
          </p>

          <h2 className="mt-12 text-2xl font-bold sm:text-3xl">The plan for each position</h2>
          <div className="mt-5 border-t-2 border-foreground">
            {positions.map((p) => (
              <details key={p.id} className="border-b border-border">
                <summary className="cursor-pointer py-3">
                  <h3 className="inline font-display text-lg font-bold">{p.name}</h3>
                </summary>
                <p className="pb-4 leading-relaxed">
                  {p.fen.split(' ')[1] === 'w' ? 'White' : 'Black'} to move. {targetLabel(p.target)}. {p.idea}
                </p>
              </details>
            ))}
          </div>
        </div>

        <div>
          <h2 className="text-2xl font-bold sm:text-3xl">More endgames</h2>
          <ul className="mt-5 border-t-2 border-foreground">
            {endgames
              .filter((e) => e.slug !== endgame.slug)
              .map((e) => (
                <li key={e.slug} className="border-b border-border">
                  <Link
                    href={endgamePath(e.slug)}
                    className="block py-2.5 font-medium decoration-signal decoration-4 underline-offset-8 hover:underline"
                  >
                    {e.name}
                  </Link>
                </li>
              ))}
          </ul>
        </div>
      </div>
      <SiteFooter />
    </>
  );
}
