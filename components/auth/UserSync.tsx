'use client';

import { useEffect } from 'react';
import { useAuth } from '@clerk/nextjs';
import { useOnline } from '@/hooks/useOnline';
import { useUserStore } from '@/store/user-store';

/**
 * Keeps the Zustand user store in sync with Clerk's auth state. On sign-in it
 * loads the server-side profile/stats; on sign-out `/api/user` returns 401 and
 * the store falls back to the local guest. Runs again when the connection comes
 * back, which also sends stats earned offline. Only mounted when Clerk is enabled.
 */
export function UserSync() {
  const { isLoaded, isSignedIn, getToken } = useAuth();
  const online = useOnline();
  const fetchUser = useUserStore((s) => s.fetchUser);

  useEffect(() => {
    if (!isLoaded || !online) return;
    let active = true;
    void (async () => {
      // The session cookie lasts a minute and can't be renewed offline.
      if (isSignedIn) await getToken({ skipCache: true }).catch(() => null);
      if (active) await fetchUser(isSignedIn);
    })();
    return () => {
      active = false;
    };
    // `getToken` changes on every render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isLoaded, isSignedIn, online, fetchUser]);

  return null;
}
