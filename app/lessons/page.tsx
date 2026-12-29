import { LessonsIndex } from '@/components/lessons/LessonsIndex';
import { SiteFooter } from '@/components/layout/SiteFooter';
import { JsonLd } from '@/components/seo/JsonLd';
import { catalog, lessonPath } from '@/lib/lessons/catalog';
import { breadcrumbLd, pageMetadata, publisherRef } from '@/lib/seo';
import { absoluteUrl } from '@/lib/site';

const lessonCount = catalog.reduce((n, m) => n + m.totalCount, 0);
const description = `Learn chess free with ${lessonCount} interactive lessons in ${catalog.length} modules: how pieces move, tactics, checkmates, openings and endgames, on boards you play on.`;

export const metadata = pageMetadata({
  title: 'Free Chess Lessons for Beginners and Up',
  description,
  path: '/lessons',
});

export default function LessonsPage() {
  return (
    <>
      <JsonLd
        graph={[
          breadcrumbLd([
            { name: 'Home', path: '/' },
            { name: 'Lessons', path: '/lessons' },
          ]),
          {
            '@type': 'Course',
            '@id': absoluteUrl('/lessons#course'),
            name: 'Learn Chess',
            description,
            url: absoluteUrl('/lessons'),
            provider: publisherRef,
            inLanguage: 'en',
            isAccessibleForFree: true,
            offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD', category: 'Free' },
            hasCourseInstance: {
              '@type': 'CourseInstance',
              courseMode: 'Online',
              courseWorkload: `PT${Math.round(
                catalog.flatMap((m) => m.lessons).reduce((n, l) => n + l.estimatedMinutes, 0) / 60
              )}H`,
            },
            syllabusSections: catalog.map((m) => ({
              '@type': 'Syllabus',
              name: m.title,
              description: m.description,
            })),
          },
          {
            '@type': 'ItemList',
            itemListElement: catalog
              .flatMap((m) => m.lessons.map((l) => ({ name: l.title, path: lessonPath(m.slug, l.slug) })))
              .map((l, i) => ({
                '@type': 'ListItem',
                position: i + 1,
                name: l.name,
                url: absoluteUrl(l.path),
              })),
          },
        ]}
      />
      <LessonsIndex catalog={catalog} />
      <SiteFooter />
    </>
  );
}
