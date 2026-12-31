import type { Metadata } from 'next';
import { SiteFooter } from '@/components/layout/SiteFooter';

export const metadata: Metadata = {
  title: 'My Games',
  description: 'Review and replay your games against the computer, with analysis and mistake training.',
  robots: { index: false, follow: true },
  alternates: { canonical: '/games' },
};

export default function GamesLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      {/* Keeps the footer below the fold while the page loads. */}
      <div className="min-h-[calc(100dvh-4rem)]">{children}</div>
      <SiteFooter />
    </>
  );
}
