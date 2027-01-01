'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { useOnline } from '@/hooks/useOnline';
import { keepEngine, keepPage, offlineSupported } from '@/lib/offline/client';
import { flushOutbox } from '@/lib/outbox';
import { useOpeningStore } from '@/store/opening-store';
import { useOwnOpeningsStore } from '@/store/own-openings-store';
import { useUserStore } from '@/store/user-store';

const enabled = process.env.NODE_ENV === 'production';

/** Respect "data saver": these visitors download only what they open. */
const savesData = () =>
  (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData === true;

/** Installs the service worker, keeps opened pages, and sends saves that were waiting. */
export function OfflineSync() {
  const pathname = usePathname();
  const online = useOnline();
  const sessionKnown = useUserStore((s) => s.sessionKnown);
  const userId = useUserStore((s) => s.user?.id);
  /** These pages say which lines and endgames are due, so they need the account's too. */
  const showsLines = pathname === '/' || pathname.startsWith('/openings') || pathname.startsWith('/endgames');

  useEffect(() => {
    if (!enabled || !offlineSupported() || savesData()) return;
    const register = () => {
      navigator.serviceWorker
        .register(`/sw.js?v=${process.env.NEXT_PUBLIC_BUILD_ID}`)
        .catch((error) => console.warn('Offline mode is unavailable:', error));
    };
    // After the page has loaded, so downloads for later don't slow it down.
    if (document.readyState === 'complete') {
      register();
      return;
    }
    window.addEventListener('load', register, { once: true });
    return () => window.removeEventListener('load', register);
  }, []);

  // Moving between pages inside the app doesn't request their HTML, so ask for it.
  useEffect(() => {
    if (!enabled || !online || !offlineSupported() || savesData()) return;
    const timer = setTimeout(() => {
      if (!pathname.startsWith('/games/')) void keepPage(pathname);
      if (pathname === '/play' || pathname === '/analysis') void keepEngine();
    }, 2000);
    return () => clearTimeout(timer);
  }, [pathname, online]);

  useEffect(() => {
    useOpeningStore.getState().refresh();
    useOwnOpeningsStore.getState().refresh();
  }, [userId]);

  useEffect(() => {
    if (!online) return;
    const send = () => {
      if (document.visibilityState !== 'visible') return;
      void flushOutbox();
      void useOpeningStore.getState().sync({ onlyUnsent: !showsLines });
      void useOwnOpeningsStore.getState().sync({ onlyUnsent: !showsLines && !pathname.startsWith('/games') });
      // With Clerk, `UserSync` reconciles stats instead.
      const { unsavedStats, saveProgress } = useUserStore.getState();
      if (unsavedStats && !process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY) void saveProgress();
    };
    send();
    // The connection can take a moment to work after it is announced.
    const again = setTimeout(() => {
      void flushOutbox();
      void useOpeningStore.getState().sync({ onlyUnsent: true });
      void useOwnOpeningsStore.getState().sync({ onlyUnsent: true });
    }, 5000);
    document.addEventListener('visibilitychange', send);
    return () => {
      clearTimeout(again);
      document.removeEventListener('visibilitychange', send);
    };
  }, [online, sessionKnown, userId, showsLines, pathname]);

  return null;
}
