import type { Metadata } from 'next';
import { absoluteUrl } from '@/lib/site';

export const SITE_NAME = 'Chess Reinforced';

interface PageSeo {
  /** Without the site name; the layout template adds it. */
  title: string;
  description: string;
  path: string;
  /** Share image path. Defaults to the site card. */
  image?: string;
  /** Path of the plain-Markdown version, when the page has one. */
  markdown?: string;
  type?: 'website' | 'article';
  /** Use `title` as is, without the "· Chess Reinforced" suffix. */
  absoluteTitle?: boolean;
}

/**
 * Complete metadata for one indexable page. Next.js replaces `openGraph` and
 * `twitter` wholesale instead of merging them with the layout's, so a page that
 * sets only some fields silently loses its share image. Always build them here.
 */
export function pageMetadata({
  title,
  description,
  path,
  image = '/og.png',
  markdown,
  type = 'website',
  absoluteTitle = false,
}: PageSeo): Metadata {
  const shareTitle = absoluteTitle ? title : `${title} · ${SITE_NAME}`;
  const images = [{ url: image, width: 1200, height: 630, alt: title }];
  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    alternates: {
      canonical: path,
      ...(markdown && { types: { 'text/markdown': markdown } }),
    },
    openGraph: { type, url: path, siteName: SITE_NAME, locale: 'en_US', title: shareTitle, description, images },
    twitter: { card: 'summary_large_image', title: shareTitle, description, images: [image] },
  };
}

export interface Crumb {
  name: string;
  path: string;
}

export function breadcrumbLd(crumbs: Crumb[]) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: crumbs.map((c, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: c.name,
      item: absoluteUrl(c.path),
    })),
  };
}

export interface Faq {
  q: string;
  a: string;
}

export function faqLd(faqs: Faq[]) {
  return {
    '@type': 'FAQPage',
    mainEntity: faqs.map((f) => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: f.a },
    })),
  };
}

/** References to the site-wide nodes declared in the root layout. */
export const publisherRef = { '@id': `${absoluteUrl('/')}#organization` };
export const websiteRef = { '@id': `${absoluteUrl('/')}#website` };
