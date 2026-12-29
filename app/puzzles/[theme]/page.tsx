import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { PuzzleSet } from '@/components/puzzles/PuzzleSet';
import { SiteFooter } from '@/components/layout/SiteFooter';
import { Breadcrumbs } from '@/components/seo/Breadcrumbs';
import { JsonLd } from '@/components/seo/JsonLd';
import { findPuzzleTheme, puzzlesForTheme, puzzleThemePath } from '@/lib/puzzles/collections';
import { breadcrumbLd, pageMetadata, publisherRef } from '@/lib/seo';
import { absoluteUrl } from '@/lib/site';
import { puzzleThemes } from '@/prisma/content/puzzle-themes';

type Params = { params: Promise<{ theme: string }> };

export const dynamicParams = false;

export const generateStaticParams = () => puzzleThemes.map((t) => ({ theme: t.slug }));

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { theme: slug } = await params;
  const theme = findPuzzleTheme(slug);
  if (!theme) return {};
  return pageMetadata({
    title: theme.title,
    description: theme.description,
    path: puzzleThemePath(slug),
    image: `/og/puzzles/${slug}`,
    markdown: `${puzzleThemePath(slug)}.md`,
  });
}

export default async function PuzzleThemePage({ params }: Params) {
  const { theme: slug } = await params;
  const theme = findPuzzleTheme(slug);
  if (!theme) notFound();

  const puzzles = puzzlesForTheme(theme.theme);
  const path = puzzleThemePath(slug);
  const crumbs = [
    { name: 'Puzzles', path: '/puzzles' },
    { name: theme.name, path },
  ];

  return (
    <>
      <JsonLd
        graph={[
          breadcrumbLd(crumbs),
          {
            '@type': 'LearningResource',
            name: theme.title,
            description: theme.description,
            url: absoluteUrl(path),
            learningResourceType: 'Practice problem',
            about: { '@type': 'Thing', name: 'Chess' },
            inLanguage: 'en',
            isAccessibleForFree: true,
            publisher: publisherRef,
          },
        ]}
      />
      <div className="container mx-auto px-4 pt-6 [--stage-chrome:19rem]">
        <Breadcrumbs crumbs={crumbs} />
        <h1 className="text-3xl font-extrabold sm:text-4xl">{theme.name} puzzles</h1>
        <p className="mb-6 mt-2 max-w-[70ch] text-muted-foreground">{theme.intro}</p>
        <PuzzleSet
          name={theme.name}
          puzzles={puzzles.map(({ id, fen, moves, rating, themes }) => ({ id, fen, moves, rating, themes }))}
        />
      </div>

      <div className="container mx-auto mt-14 grid max-w-6xl gap-12 border-t border-border px-4 pt-12 lg:grid-cols-2 lg:gap-16">
        <div>
          <h2 className="text-2xl font-bold sm:text-3xl">How to solve them</h2>
          <ol className="mt-5 list-decimal space-y-2 pl-5 leading-relaxed marker:font-mono">
            {theme.tips.map((tip) => (
              <li key={tip}>{tip}</li>
            ))}
          </ol>
          <p className="mt-5">
            New to this?{' '}
            <Link
              href={theme.learn.href}
              className="font-medium text-primary-600 underline decoration-1 underline-offset-4 hover:decoration-2 dark:text-primary-300"
            >
              {theme.learn.label}
            </Link>
          </p>

          <h2 className="mt-12 text-2xl font-bold sm:text-3xl">More puzzle themes</h2>
          <ul className="mt-5 grid grid-cols-2 gap-x-6 border-t-2 border-foreground">
            {puzzleThemes
              .filter((t) => t.slug !== slug)
              .map((t) => (
                <li key={t.slug} className="border-b border-border">
                  <Link
                    href={puzzleThemePath(t.slug)}
                    className="block py-2.5 font-medium decoration-signal decoration-4 underline-offset-8 hover:underline"
                  >
                    {t.name}
                  </Link>
                </li>
              ))}
          </ul>
        </div>

        <details className="self-start border-t-2 border-foreground">
          <summary className="cursor-pointer py-4 font-display text-xl font-bold">Show the answers</summary>
          <ol className="text-sm">
            {puzzles.map((p, i) => (
              <li key={p.id} className="grid grid-cols-[2.5rem_1fr] gap-y-0.5 border-t border-border py-2.5">
                <span className="font-mono text-muted-foreground">{i + 1}</span>
                <span className="font-mono font-semibold">{p.answer}</span>
                <span className="col-start-2 text-muted-foreground">
                  {p.sideToMove} to move, rated {p.rating}
                </span>
              </li>
            ))}
          </ol>
        </details>
      </div>
      <SiteFooter />
    </>
  );
}
