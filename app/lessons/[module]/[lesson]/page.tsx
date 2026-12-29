import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { LessonView } from '@/components/lessons/LessonView';
import { SiteFooter } from '@/components/layout/SiteFooter';
import { JsonLd } from '@/components/seo/JsonLd';
import { catalog, findLesson, lessonPath, lessonSeoFor } from '@/lib/lessons/catalog';
import { morePractice, practiceFor } from '@/lib/lessons/practice';
import { breadcrumbLd, pageMetadata, publisherRef } from '@/lib/seo';
import { absoluteUrl } from '@/lib/site';

type Params = { params: Promise<{ module: string; lesson: string }> };

// Every lesson is known at build time; anything else is a real 404.
export const dynamicParams = false;

export function generateStaticParams() {
  return catalog.flatMap((m) => m.lessons.map((l) => ({ module: m.slug, lesson: l.slug })));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { module, lesson } = await params;
  const path = lessonPath(module, lesson);
  return pageMetadata({
    ...lessonSeoFor(lesson),
    path,
    image: `/og/lessons/${lesson}`,
    markdown: `${path}.md`,
    type: 'article',
  });
}

export default async function LessonPage({ params }: Params) {
  const { lesson: slug } = await params;
  const lesson = findLesson(slug);
  if (!lesson) notFound();

  const path = lessonPath(lesson.moduleSlug, slug);
  const seo = lessonSeoFor(slug);
  const level = catalog.find((m) => m.slug === lesson.moduleSlug)?.level;

  return (
    <>
      <JsonLd
        graph={[
          breadcrumbLd([
            { name: 'Lessons', path: '/lessons' },
            { name: lesson.title, path },
          ]),
          {
            '@type': 'LearningResource',
            '@id': absoluteUrl(`${path}#lesson`),
            name: lesson.title,
            headline: seo.title,
            description: seo.description,
            url: absoluteUrl(path),
            image: absoluteUrl(`/og/lessons/${slug}`),
            learningResourceType: 'Interactive lesson',
            educationalLevel: level,
            timeRequired: `PT${lesson.estimatedMinutes}M`,
            teaches: lesson.description,
            about: { '@type': 'Thing', name: 'Chess' },
            inLanguage: 'en',
            isAccessibleForFree: true,
            isPartOf: { '@id': absoluteUrl('/lessons#course') },
            publisher: publisherRef,
          },
        ]}
      />
      <LessonView
        key={slug}
        lesson={lesson}
        catalog={catalog}
        practice={practiceFor(slug).map(({ id, fen, moves, rating, themes }) => ({ id, fen, moves, rating, themes }))}
        morePractice={morePractice(slug)}
      />
      <SiteFooter />
    </>
  );
}
