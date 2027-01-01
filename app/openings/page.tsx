import Link from 'next/link';
import { SiteFooter } from '@/components/layout/SiteFooter';
import { OwnOpenings } from '@/components/openings/OwnOpeningList';
import { PracticeLink } from '@/components/openings/PracticeLink';
import { ProgressNote } from '@/components/openings/ProgressNote';
import { FaqList } from '@/components/seo/FaqList';
import { JsonLd } from '@/components/seo/JsonLd';
import { allLineIds, lineId, openingPath, openings } from '@/lib/openings/lines';
import { breadcrumbLd, faqLd, pageMetadata, type Faq } from '@/lib/seo';
import { absoluteUrl } from '@/lib/site';

export const metadata = pageMetadata({
  title: 'Chess Opening Trainer: Free Practice Board',
  description:
    'Free chess opening trainer. Learn the Italian Game, Sicilian, Queen’s Gambit, London and more: see why each move is played, then play it from memory.',
  path: '/openings',
});

const faqs: Faq[] = [
  {
    q: 'How many openings should a beginner learn?',
    a: 'Three are enough: one as White, one against 1.e4 and one against 1.d4. Knowing a few well beats knowing many a little.',
  },
  {
    q: 'What is the best way to memorize openings?',
    a: 'Learn the reason for each move first, then play the line from memory, and repeat it after a day, a few days and a week. The trainer does this for you.',
  },
  {
    q: 'What if my opponent plays something else?',
    a: 'Go by the ideas, not the moves: control the center, develop your pieces and castle. That is why every move here comes with its reason.',
  },
];

const groups = [
  { title: 'Playing White', side: 'w' },
  { title: 'Playing Black', side: 'b' },
] as const;

export default function OpeningsPage() {
  return (
    <>
      <JsonLd
        graph={[
          breadcrumbLd([
            { name: 'Home', path: '/' },
            { name: 'Opening trainer', path: '/openings' },
          ]),
          {
            '@type': 'ItemList',
            itemListElement: openings.map((o, i) => ({
              '@type': 'ListItem',
              position: i + 1,
              name: o.name,
              url: absoluteUrl(openingPath(o.slug)),
            })),
          },
          faqLd(faqs),
        ]}
      />
      <div className="container mx-auto max-w-5xl px-4 py-8 sm:py-12">
        <h1 className="text-4xl font-extrabold sm:text-6xl">Opening trainer</h1>
        <p className="mt-4 max-w-[60ch] text-lg text-muted-foreground">
          First see each move and why it is played. Then play the line from memory. Lines you know
          come back for a repeat after a day, then after longer and longer gaps.
        </p>
        <PracticeLink ids={allLineIds} />
        <p className="mt-4">
          <Link
            href="/games/check"
            className="font-medium text-primary-600 underline decoration-1 underline-offset-4 hover:decoration-2 dark:text-primary-300"
          >
            See where your own games left these lines
          </Link>
        </p>
        <p className="mt-2">
          <Link
            href="/openings/timed"
            className="font-medium text-primary-600 underline decoration-1 underline-offset-4 hover:decoration-2 dark:text-primary-300"
          >
            Test yourself against the clock
          </Link>
        </p>
        <OwnOpenings />
        <div className="mt-10 grid gap-12 lg:grid-cols-2 lg:gap-10">
          {groups.map((group) => (
            <section key={group.side}>
              <h2 className="text-2xl font-bold sm:text-3xl">{group.title}</h2>
              <ul className="mt-4 border-t-2 border-foreground">
                {openings
                  .filter((o) => o.side === group.side)
                  .map((o) => (
                    <li key={o.slug} className="border-b border-border">
                      <Link href={openingPath(o.slug)} className="group block py-4">
                        <span className="flex items-baseline justify-between gap-4">
                          <span className="font-display text-xl font-bold tracking-[-0.03em] decoration-signal decoration-4 underline-offset-8 group-hover:underline">
                            {o.name}
                          </span>
                          <span className="shrink-0 text-sm text-muted-foreground">
                            <ProgressNote ids={o.lines.map((l) => lineId(o.slug, l.id))} />
                          </span>
                        </span>
                        <span className="mt-1 block font-mono text-sm">{o.first}</span>
                        <span className="mt-1.5 block text-muted-foreground">{o.intro}</span>
                      </Link>
                    </li>
                  ))}
              </ul>
            </section>
          ))}
        </div>
        <div className="mt-14">
          <FaqList faqs={faqs} />
        </div>
      </div>
      <SiteFooter />
    </>
  );
}
