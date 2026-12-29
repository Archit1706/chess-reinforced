import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Markdown } from '@/components/lessons/Markdown';
import { SiteFooter } from '@/components/layout/SiteFooter';
import { Breadcrumbs } from '@/components/seo/Breadcrumbs';
import { FaqList } from '@/components/seo/FaqList';
import { JsonLd } from '@/components/seo/JsonLd';
import { findGuide, glossaryTerms, guidePath, guides } from '@/lib/guides';
import { breadcrumbLd, faqLd, pageMetadata, publisherRef, websiteRef } from '@/lib/seo';
import { absoluteUrl } from '@/lib/site';

type Params = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export const generateStaticParams = () => guides.map((g) => ({ slug: g.slug }));

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const guide = findGuide(slug);
  if (!guide) return {};
  return pageMetadata({
    title: guide.seoTitle,
    description: guide.description,
    path: guidePath(slug),
    image: `/og/guides/${slug}`,
    markdown: `${guidePath(slug)}.md`,
    type: 'article',
  });
}

export default async function GuidePage({ params }: Params) {
  const { slug } = await params;
  const guide = findGuide(slug);
  if (!guide) notFound();

  const path = guidePath(slug);
  const crumbs = [
    { name: 'Guides', path: '/guides' },
    { name: guide.title, path },
  ];
  const terms = slug === 'chess-terms' ? glossaryTerms(guide.content) : [];

  return (
    <>
      <JsonLd
        graph={[
          breadcrumbLd(crumbs),
          {
            '@type': 'Article',
            '@id': absoluteUrl(`${path}#article`),
            headline: guide.title,
            description: guide.description,
            abstract: guide.answer,
            url: absoluteUrl(path),
            mainEntityOfPage: absoluteUrl(path),
            image: absoluteUrl(`/og/guides/${slug}`),
            datePublished: guide.published,
            dateModified: guide.updated,
            author: publisherRef,
            publisher: publisherRef,
            isPartOf: websiteRef,
            about: { '@type': 'Thing', name: 'Chess' },
            inLanguage: 'en',
            isAccessibleForFree: true,
          },
          faqLd(guide.faqs),
          ...(terms.length
            ? [
                {
                  '@type': 'DefinedTermSet',
                  '@id': absoluteUrl(`${path}#terms`),
                  name: guide.title,
                  hasDefinedTerm: terms.map((t) => ({
                    '@type': 'DefinedTerm',
                    name: t.term,
                    description: t.meaning,
                  })),
                },
              ]
            : []),
        ]}
      />
      <article className="container mx-auto max-w-3xl px-4 py-8">
        <Breadcrumbs crumbs={crumbs} />
        <h1 className="text-4xl font-extrabold leading-[1.02] sm:text-6xl">{guide.title}</h1>
        <p className="mt-6 border-l-4 border-signal pl-5 text-lg leading-relaxed sm:text-xl">
          {guide.answer}
        </p>
        <Markdown content={guide.content} className="mt-8 space-y-4" />

        <div className="mt-14">
          <FaqList faqs={guide.faqs} />
        </div>

        <h2 className="mt-14 text-2xl font-bold sm:text-3xl">Read next</h2>
        <ul className="mt-5 border-t-2 border-foreground">
          {guide.related.flatMap((r) => findGuide(r) ?? []).map((g) => (
            <li key={g.slug} className="border-b border-border">
              <Link
                href={guidePath(g.slug)}
                className="block py-3.5 font-display text-lg font-bold decoration-signal decoration-4 underline-offset-8 hover:underline"
              >
                {g.title}
              </Link>
            </li>
          ))}
        </ul>
        <p className="mt-8 text-sm text-muted-foreground">
          Updated{' '}
          <time dateTime={guide.updated}>
            {new Date(`${guide.updated}T12:00:00Z`).toLocaleDateString('en-US', {
              year: 'numeric',
              month: 'long',
              day: 'numeric',
              timeZone: 'UTC',
            })}
          </time>
          . Every position on this page is checked by a chess rules engine.
        </p>
      </article>
      <SiteFooter />
    </>
  );
}
