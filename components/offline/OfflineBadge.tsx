'use client';

import { useEffect, useState } from 'react';
import { RotateCcw, WifiOff } from 'lucide-react';
import { useOnline } from '@/hooks/useOnline';
import { pendingSaves } from '@/lib/outbox';
import { useUserStore } from '@/store/user-store';

const LOOK = 'flex h-9 items-center gap-1.5 bg-signal px-2.5 text-sm font-semibold text-ink';
/** Sign-in normally loads well within this. */
const SIGN_IN_WAIT_MS = 15_000;

/** In the nav bar while there is no connection, or while saves need a reload to go out. */
export function OfflineBadge() {
  const online = useOnline();
  const stuck = useStuckSaves(online);

  if (!online) {
    return (
      <span role="status" className={LOOK} title="Progress is kept on this device and saved when you’re back online">
        <WifiOff aria-hidden className="h-4 w-4" />
        <span className="max-sm:sr-only">Offline</span>
      </span>
    );
  }
  if (!stuck) return null;
  return (
    <button type="button" className={LOOK} onClick={() => window.location.reload()}>
      <RotateCcw aria-hidden className="h-4 w-4" />
      Reload to save
    </button>
  );
}

/**
 * A page opened offline never loaded the sign-in script, so an account's saves
 * can't be sent from it. Reloading fixes that, but only the player should decide when.
 */
function useStuckSaves(online: boolean) {
  const waiting = useUserStore(
    (s) => Boolean(s.user) && s.user?.id !== 'guest' && !s.sessionKnown
  );
  const [stuck, setStuck] = useState(false);
  useEffect(() => {
    setStuck(false);
    if (!online || !waiting || !process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY) return;
    const check = () => setStuck(useUserStore.getState().unsavedStats || pendingSaves().length > 0);
    const timer = setInterval(check, SIGN_IN_WAIT_MS);
    return () => clearInterval(timer);
  }, [online, waiting]);
  return stuck;
}
