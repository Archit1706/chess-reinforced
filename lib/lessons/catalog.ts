/**
 * The curriculum, read straight from the repo's content files. Pages render from
 * this so the full text is in the HTML (for readers, search engines and AI
 * crawlers) without a database call. The database only adds who finished what.
 */
import { modules } from '@/prisma/content/lessons';
import { lessonSeo } from '@/prisma/content/lesson-seo';
import type { LessonDetail, LessonLevel, ModuleDTO } from './types';

const LEVEL_RANK: Record<string, number> = { beginner: 0, intermediate: 1, advanced: 2 };

/** Modules in teaching order, nothing completed. */
export const catalog: ModuleDTO[] = [...modules]
  .sort((a, b) => LEVEL_RANK[a.level] - LEVEL_RANK[b.level] || a.order - b.order)
  .map((m) => ({
    id: m.slug,
    slug: m.slug,
    title: m.title,
    description: m.description,
    level: m.level as LessonLevel,
    order: m.order,
    icon: m.icon,
    lessons: [...m.lessons]
      .sort((a, b) => a.order - b.order)
      .map((l) => ({
        id: l.slug,
        slug: l.slug,
        title: l.title,
        description: l.description,
        order: l.order,
        difficulty: l.difficulty,
        estimatedMinutes: l.estimatedMinutes,
        completed: false,
      })),
    completedCount: 0,
    totalCount: m.lessons.length,
  }));

export const lessonPath = (moduleSlug: string, slug: string) => `/lessons/${moduleSlug}/${slug}`;

export const lessonSeoFor = (slug: string) => lessonSeo[slug as keyof typeof lessonSeo];

/** A lesson with its text. The content's own `# Title` is dropped: pages print the title. */
export function findLesson(slug: string): LessonDetail | null {
  const mod = catalog.find((m) => m.lessons.some((l) => l.slug === slug));
  const summary = mod?.lessons.find((l) => l.slug === slug);
  const source = modules.flatMap((m) => m.lessons).find((l) => l.slug === slug);
  if (!mod || !summary || !source) return null;
  return {
    ...summary,
    moduleSlug: mod.slug,
    moduleTitle: mod.title,
    content: source.content.replace(/^\s*#\s+.*\n+/, ''),
  };
}
