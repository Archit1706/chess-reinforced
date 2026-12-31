import type { Metadata } from 'next';
import { SiteFooter } from '@/components/layout/SiteFooter';

export const metadata: Metadata = {
  title: 'Your Progress',
  description: 'Track your chess progress — rating, streaks, puzzle accuracy and an activity heatmap.',
  // User-specific dashboard; keep it out of the search index.
  robots: { index: false, follow: true },
  alternates: { canonical: '/dashboard' },
};

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      {/* Keeps the footer below the fold while the page loads. */}
      <div className="min-h-[calc(100dvh-4rem)]">{children}</div>
      <SiteFooter />
    </>
  );
}
