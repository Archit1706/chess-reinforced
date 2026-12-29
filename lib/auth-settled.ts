import { useUserStore } from '@/store/user-store';

/** Long enough for a slow phone; if Clerk is blocked we go on without it. */
const MAX_WAIT_MS = 5000;

/**
 * Wait until Clerk has refreshed a returning player's session. Its cookie lasts
 * about a minute, so a request sent as the page opens can carry an expired one
 * and get a guest's (empty) data. Guests have nothing to refresh and never wait.
 */
export function authSettled(): Promise<void> {
  const settled = () => {
    const { user, authChecked } = useUserStore.getState();
    return authChecked || !user || user.id === 'guest';
  };
  const offline = typeof navigator !== 'undefined' && navigator.onLine === false;
  if (!process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY || offline || settled()) return Promise.resolve();

  return new Promise((resolve) => {
    const finish = () => {
      clearTimeout(timer);
      unsubscribe();
      resolve();
    };
    const timer = setTimeout(finish, MAX_WAIT_MS);
    const unsubscribe = useUserStore.subscribe(() => {
      if (settled()) finish();
    });
  });
}
