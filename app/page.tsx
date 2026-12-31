import { Landing } from '@/components/landing/Landing';
import { endgameRefs } from '@/lib/endgames/catalog';
import { allLineIds } from '@/lib/openings/lines';
import { nextLesson } from '@/lib/today/next-lesson';
import { pageMetadata } from '@/lib/seo';

export const metadata = pageMetadata({
  title: 'Learn Chess Free with Lessons and Puzzles · Chess Reinforced',
  absoluteTitle: true,
  description:
    'Learn chess for free with interactive lessons, puzzles from real games and a computer opponent at your level. Clear guides for beginners. No account needed.',
  path: '/',
});

export default function HomePage() {
  return <Landing firstLesson={nextLesson()} openingIds={allLineIds} endgames={endgameRefs} />;
}
