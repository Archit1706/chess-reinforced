import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { SiteFooter } from '@/components/layout/SiteFooter';
import { OpeningTrainer } from '@/components/openings/OpeningTrainer';
import { Breadcrumbs } from '@/components/seo/Breadcrumbs';
import { JsonLd } from '@/components/seo/JsonLd';
import { findOpening, openingLines, openingPath, openings } from '@/lib/openings/lines';
import { numbered } from '@/lib/openings/types';
import { breadcrumbLd, pageMetadata, publisherRef } from '@/lib/seo';
import { absoluteUrl } from '@/lib/site';

type Params = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export const generateStaticParams = () => openings.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const opening = findOpening((await params).slug);
  if (!opening) return {};
  const path = openingPath(opening.slug);
  return pageMetadata({
    title: opening.title,
    description: opening.description,
    path,
    image: `/og/openings/${opening.slug}`,
    markdown: `${path}.md`,
  });
}

export default async function OpeningPage({ params }: Params) {
  const opening = findOpening((await params).slug);
  if (!opening) notFound();

  const lines = openingLines(opening);
  const path = openingPath(opening.slug);
  const crumbs = [
    { name: 'Openings', path: '/openings' },
    { name: opening.name, path },
  ];

  return (
    <>
      <JsonLd
        graph={[
          breadcrumbLd(crumbs),
          {
            '@type': 'LearningResource',
            name: opening.title,
            description: opening.description,
            url: absoluteUrl(path),
            learningResourceType: 'Interactive exercise',
            about: { '@type': 'Thing', name: opening.name },
            inLanguage: 'en',
            isAccessibleForFree: true,
            publisher: publisherRef,
          },
        ]}
      />
      <div className="container mx-auto px-4 pt-6 [--stage-chrome:16rem]">
        <Breadcrumbs crumbs={crumbs} />
        <h1 className="mb-4 text-2xl font-extrabold sm:text-4xl">{opening.name}</h1>
        <OpeningTrainer lines={lines} side={opening.side} />
      </div>

      <div className="container mx-auto mt-14 grid max-w-6xl gap-12 border-t border-border px-4 pt-12 lg:grid-cols-[2fr_3fr] lg:gap-16">
        <div>
          <h2 className="text-2xl font-bold sm:text-3xl">The main ideas</h2>
          <p className="mt-5 leading-relaxed">{opening.intro}</p>
          <ul className="mt-4 list-disc space-y-2 pl-5 leading-relaxed">
            {opening.ideas.map((idea) => (
              <li key={idea}>{idea}</li>
            ))}
          </ul>
          <p className="mt-5">
            <Link
              href={opening.learn.href}
              className="font-medium text-primary-600 underline decoration-1 underline-offset-4 hover:decoration-2 dark:text-primary-300"
            >
              {opening.learn.label}
            </Link>
          </p>
          <p className="mt-2">
            <Link
              href={`/openings/timed?opening=${opening.slug}`}
              className="font-medium text-primary-600 underline decoration-1 underline-offset-4 hover:decoration-2 dark:text-primary-300"
            >
              Drill it against the clock
            </Link>
          </p>

          <h2 className="mt-12 text-2xl font-bold sm:text-3xl">More openings</h2>
          <ul className="mt-5 grid grid-cols-2 gap-x-6 border-t-2 border-foreground">
            {openings
              .filter((o) => o.slug !== opening.slug)
              .map((o) => (
                <li key={o.slug} className="border-b border-border">
                  <Link
                    href={openingPath(o.slug)}
                    className="block py-2.5 font-medium decoration-signal decoration-4 underline-offset-8 hover:underline"
                  >
                    {o.name}
                  </Link>
                </li>
              ))}
          </ul>
        </div>

        <section>
          <h2 className="text-2xl font-bold sm:text-3xl">Every line, move by move</h2>
          <div className="mt-5 border-t-2 border-foreground">
            {lines.map((line) => (
              <details key={line.id} className="border-b border-border">
                <summary className="cursor-pointer py-4">
                  <h3 className="inline font-display text-xl font-bold">{line.name}</h3>
                  <span className="mt-1 block font-mono text-sm text-muted-foreground">
                    {numbered(line.moves).join(' ')}
                  </span>
                </summary>
                <dl className="grid grid-cols-[5.5rem_1fr] gap-y-2 pb-5">
                  {line.moves.map(
                    (m, i) =>
                      m.note && (
                        <div key={i} className="contents">
                          <dt className="font-mono font-semibold">
                            {Math.floor(i / 2) + 1}
                            {i % 2 ? '...' : '.'}
                            {m.san}
                          </dt>
                          <dd>{m.note}</dd>
                        </div>
                      )
                  )}
                  <dt className="font-semibold">Plan</dt>
                  <dd>{line.plan}</dd>
                </dl>
              </details>
            ))}
          </div>
        </section>
      </div>
      <SiteFooter />
    </>
  );
}
