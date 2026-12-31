import type { Metadata } from 'next';
import { SiteFooter } from '@/components/layout/SiteFooter';
import { GamesCheck } from '@/components/openings/GamesCheck';
import { Breadcrumbs } from '@/components/seo/Breadcrumbs';
import { practiceLines } from '@/lib/openings/lines';
import { pageMetadata } from '@/lib/seo';

/** Each visitor's own games, so there is nothing here for a search engine. */
export const metadata: Metadata = {
  ...pageMetadata({
    title: 'Check My Openings: Where Your Games Left the Line',
    description:
      'See where each of your saved games left the opening you were playing, what the line plays instead and why, then drill that line. Free, no account needed.',
    path: '/games/check',
  }),
  robots: { index: false, follow: true },
};

const crumbs = [
  { name: 'My Games', path: '/games' },
  { name: 'Openings check', path: '/games/check' },
];

export default function GamesCheckPage() {
  return (
    <>
      <div className="container mx-auto max-w-3xl px-4 pt-6">
        <Breadcrumbs crumbs={crumbs} />
        <h1 className="text-3xl font-extrabold sm:text-5xl">Openings check</h1>
        <p className="mt-3 max-w-[60ch] text-muted-foreground">
          Your saved games, compared with the openings in the trainer: where you left the line, what it
          plays there and why.
        </p>
        <GamesCheck lines={practiceLines()} />
      </div>
      <SiteFooter />
    </>
  );
}
