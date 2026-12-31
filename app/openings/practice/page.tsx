import type { Metadata } from 'next';
import { SiteFooter } from '@/components/layout/SiteFooter';
import { OpeningPractice } from '@/components/openings/OpeningPractice';
import { Breadcrumbs } from '@/components/seo/Breadcrumbs';
import { practiceLines } from '@/lib/openings/lines';
import { pageMetadata } from '@/lib/seo';

/** Each visitor's own list, so there is nothing here for a search engine. */
export const metadata: Metadata = {
  ...pageMetadata({
    title: 'Opening Practice: Repeat Your Due Lines',
    description:
      'Repeat the opening lines you have learned just before you would forget them, mixed from all your openings and played from memory. Free, no account needed.',
    path: '/openings/practice',
  }),
  robots: { index: false, follow: true },
};

const crumbs = [
  { name: 'Openings', path: '/openings' },
  { name: 'Practice', path: '/openings/practice' },
];

export default function OpeningPracticePage() {
  return (
    <>
      <div className="container mx-auto px-4 pt-6 [--stage-chrome:16rem]">
        <Breadcrumbs crumbs={crumbs} />
        <h1 className="mb-4 text-2xl font-extrabold sm:text-4xl">Opening practice</h1>
        <OpeningPractice lines={practiceLines()} />
        <p className="mt-10 max-w-[60ch] text-muted-foreground">
          Lines you’ve learned come back after a day, then after longer and longer gaps. Play each
          one from memory. If you slip or ask for help, the line stays on the list until you get it
          right.
        </p>
      </div>
      <SiteFooter />
    </>
  );
}
