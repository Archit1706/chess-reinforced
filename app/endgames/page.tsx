import Link from 'next/link';
import { EndgameNote, EndgameStart } from '@/components/endgames/EndgameProgress';
import { SiteFooter } from '@/components/layout/SiteFooter';
import { FaqList } from '@/components/seo/FaqList';
import { JsonLd } from '@/components/seo/JsonLd';
import { endgamePath, endgameRefs, groups, positionId } from '@/lib/endgames/catalog';
import { breadcrumbLd, faqLd, pageMetadata, type Faq } from '@/lib/seo';
import { absoluteUrl } from '@/lib/site';
import { endgames } from '@/prisma/content/endgames';

export const metadata = pageMetadata({
  title: 'Chess Endgame Trainer: Free Practice Board',
  description:
    'Free chess endgame trainer. Practice checkmates, king and pawn, Lucena, Philidor and more against Stockfish, and see at once when a win slips away.',
  path: '/endgames',
});

const faqs: Faq[] = [
  {
    q: 'Which endgames should a beginner learn first?',
    a: 'Checkmate with a queen, with two rooks and with one rook. After that, king and pawn against king, because so many endgames come down to it.',
  },
  {
    q: 'How does the trainer know that a move gives away the win?',
    a: 'Stockfish looks at the position after each of your moves. If a win has become a draw, or a draw has become a loss, the trainer stops you, shows the reply, and lets you take the move back.',
  },
  {
    q: 'Do I have to find the best move every time?',
    a: 'No. Any move that keeps the win, or the draw, is accepted. For checkmates you also see how many moves best play needs.',
  },
];

export default function EndgamesPage() {
  return (
    <>
      <JsonLd
        graph={[
          breadcrumbLd([
            { name: 'Home', path: '/' },
            { name: 'Endgame trainer', path: '/endgames' },
          ]),
          {
            '@type': 'ItemList',
            itemListElement: endgames.map((e, i) => ({
              '@type': 'ListItem',
              position: i + 1,
              name: e.name,
              url: absoluteUrl(endgamePath(e.slug)),
            })),
          },
          faqLd(faqs),
        ]}
      />
      <div className="container mx-auto max-w-5xl px-4 py-8 sm:py-12">
        <h1 className="text-4xl font-extrabold sm:text-6xl">Endgame trainer</h1>
        <p className="mt-4 max-w-[60ch] text-lg text-muted-foreground">
          Play out the endings that decide games, against an engine that defends as well as it can. The
          moment a move gives away the win or the draw, you hear about it and can take it back.
        </p>
        <EndgameStart all={endgameRefs} />
        <div className="mt-10 grid gap-12 lg:grid-cols-2 lg:gap-x-10">
          {groups.map((group) => (
            <section key={group.id}>
              <h2 className="text-2xl font-bold sm:text-3xl">{group.title}</h2>
              <ul className="mt-4 border-t-2 border-foreground">
                {endgames
                  .filter((e) => e.group === group.id)
                  .map((e) => (
                    <li key={e.slug} className="border-b border-border">
                      <Link href={endgamePath(e.slug)} className="group block py-4">
                        <span className="flex items-baseline justify-between gap-4">
                          <span className="font-display text-xl font-bold tracking-[-0.03em] decoration-signal decoration-4 underline-offset-8 group-hover:underline">
                            {e.name}
                          </span>
                          <span className="shrink-0 text-sm text-muted-foreground">
                            <EndgameNote ids={e.positions.map((p) => positionId(e.slug, p.id))} />
                          </span>
                        </span>
                        <span className="mt-1.5 block text-muted-foreground">{e.intro}</span>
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
