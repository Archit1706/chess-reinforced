import type { Metadata } from 'next';
import { SiteFooter } from '@/components/layout/SiteFooter';

export const metadata: Metadata = {
  title: 'Settings',
  description: 'Customize the board, theme, sound, animations and analysis settings.',
  robots: { index: false, follow: true },
  alternates: { canonical: '/settings' },
};

export default function SettingsLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      {/* Keeps the footer below the fold while the page loads. */}
      <div className="min-h-[calc(100dvh-4rem)]">{children}</div>
      <SiteFooter />
    </>
  );
}
