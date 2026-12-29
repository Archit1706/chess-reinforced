import { guides, type Guide } from '@/prisma/content/guides';

export { guides };
export type { Guide };

export const GUIDE_GROUPS: Guide['group'][] = ['Start here', 'Rules', 'Openings', 'Get better', 'About chess'];

export const guidePath = (slug: string) => `/guides/${slug}`;

export const findGuide = (slug: string) => guides.find((g) => g.slug === slug) ?? null;

/** Glossary entries: lines like "- **Term**: meaning. [Lesson](/path)". */
export function glossaryTerms(content: string): { term: string; meaning: string }[] {
  return Array.from(content.matchAll(/^- \*\*(.+?)\*\*: (.+)$/gm), ([, term, meaning]) => ({
    term,
    meaning: meaning.replace(/\s*\[[^\]]+\]\([^)]+\)\.?/g, '').trim(),
  }));
}
