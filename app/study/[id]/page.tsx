import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { GameViewer } from '@/components/chess/GameViewer';
import { Badge } from '@/components/ui/badge';
import { SiteFooter } from '@/components/layout/SiteFooter';
import { Breadcrumbs } from '@/components/seo/Breadcrumbs';
import { JsonLd } from '@/components/seo/JsonLd';
import { findStudyGame, resultLabel, studyGames } from '@/lib/famous-games/catalog';
import { formatTheme } from '@/lib/puzzles/lichess';
import { breadcrumbLd, pageMetadata, publisherRef } from '@/lib/seo';
import { absoluteUrl } from '@/lib/site';

type Params = { params: Promise<{ id: string }> };

export const dynamicParams = false;

export const generateStaticParams = () => studyGames.map((g) => ({ id: g.id }));

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { id } = await params;
  const game = findStudyGame(id);
  if (!game) return {};
  return pageMetadata({
    title: game.title,
    description: game.description,
    path: `/study/${id}`,
    image: `/og/study/${id}`,
    markdown: `/study/${id}.md`,
    type: 'article',
  });
}

export default async function StudyGamePage({ params }: Params) {
  const { id } = await params;
  const game = findStudyGame(id);
  if (!game) notFound();

  const path = `/study/${id}`;
  const crumbs = [
    { name: 'Famous games', path: '/study' },
    { name: game.name, path },
  ];

  return (
    <>
      <JsonLd
        graph={[
          breadcrumbLd(crumbs),
          {
            '@type': 'LearningResource',
            name: game.name,
            headline: game.title,
            description: game.description,
            url: absoluteUrl(path),
            image: absoluteUrl(`/og/study/${id}`),
            learningResourceType: 'Annotated chess game',
            about: [game.white, game.black].map((name) => ({ '@type': 'Person', name })),
            inLanguage: 'en',
            isAccessibleForFree: true,
            publisher: publisherRef,
          },
        ]}
      />
      <article className="container mx-auto max-w-4xl px-4 py-8">
        <Breadcrumbs crumbs={crumbs} />
        <h1 className="text-4xl font-extrabold sm:text-5xl">{game.name}</h1>
        <p className="mt-3 text-lg text-muted-foreground">
          {game.white} vs {game.black}, {game.event}, {game.year}. {resultLabel(game.result)}.
        </p>
        <div className="mt-3 flex flex-wrap items-center gap-1.5">
          {game.eco && (
            <Badge variant="outline" className="font-mono">
              {game.eco}
            </Badge>
          )}
          {game.themes.map((t) => (
            <Badge key={t} variant="secondary" className="text-xs">
              {formatTheme(t)}
            </Badge>
          ))}
        </div>

        <div className="mt-6 max-w-[65ch] space-y-4 leading-relaxed">
          {game.story.map((p) => (
            <p key={p}>{p}</p>
          ))}
        </div>

        <h2 className="mb-4 mt-10 text-2xl font-bold">Replay the game</h2>
        <GameViewer pgn={game.pgn} />
        <p className="mt-3 text-sm text-muted-foreground">
          Use the controls or your arrow keys, or click any move to jump to it.
        </p>

        <h2 className="mt-10 text-2xl font-bold">Key moments</h2>
        <dl className="mt-4 border-t-2 border-foreground">
          {game.moments.map((m) => (
            <div key={m.move} className="grid gap-1 border-b border-border py-4 sm:grid-cols-[8rem_1fr]">
              <dt className="font-mono font-semibold">{m.move}</dt>
              <dd className="leading-relaxed">{m.text}</dd>
            </div>
          ))}
        </dl>

        <h2 className="mt-10 text-2xl font-bold">Full notation (PGN)</h2>
        <p className="mt-3 overflow-x-auto bg-muted p-4 font-mono text-sm leading-relaxed">{game.pgn}</p>

        <h2 className="mt-10 text-2xl font-bold">More famous games</h2>
        <ul className="mt-3 space-y-2">
          {studyGames
            .filter((g) => g.id !== id)
            .map((g) => (
              <li key={g.id}>
                <Link
                  href={`/study/${g.id}`}
                  className="font-medium text-primary-600 underline-offset-4 hover:underline dark:text-primary-300"
                >
                  {g.name}
                </Link>{' '}
                <span className="text-muted-foreground">({g.year})</span>
              </li>
            ))}
        </ul>
      </article>
      <SiteFooter />
    </>
  );
}
