/* eslint-disable @next/next/no-html-link-for-pages -- only full page loads work offline */
import type { Metadata } from 'next';
import { Button } from '@/components/ui/button';
import { KeptLessons } from '@/components/offline/KeptLessons';

export const metadata: Metadata = {
  title: 'You’re offline',
  robots: { index: false, follow: true },
};

/** Shown by the service worker for a page this device hasn't kept. */
export default function OfflinePage() {
  return (
    <div className="container mx-auto max-w-4xl px-4 py-16 sm:py-24">
      <h1 className="text-4xl font-extrabold sm:text-6xl">No connection.</h1>
      <p className="mt-4 max-w-[48ch] text-lg text-muted-foreground">
        This page isn&apos;t on your device, but there is plenty that is. Your progress is saved
        when you&apos;re back online.
      </p>
      <div className="mt-8 flex flex-wrap gap-3">
        <Button asChild size="lg">
          <a href="/play">Play the computer</a>
        </Button>
        <Button asChild size="lg" variant="outline">
          <a href="/two-player">Play a friend here</a>
        </Button>
        <Button asChild size="lg" variant="outline">
          <a href="/puzzles?tab=practice">Solve puzzles</a>
        </Button>
        <Button asChild size="lg" variant="outline">
          <a href="/lessons">All lessons</a>
        </Button>
      </div>
      <KeptLessons />
    </div>
  );
}
