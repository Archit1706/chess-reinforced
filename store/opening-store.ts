import { create } from 'zustand';
import { postJson } from '@/lib/api-write';
import {
  afterRun,
  mergeServer,
  readProgress,
  unsentLines,
  writeProgress,
  type OpeningProgress,
  type SyncedLine,
} from '@/lib/openings/progress';
import { currentOwner } from '@/lib/outbox';
import { useUserStore } from '@/store/user-store';

interface OpeningStore {
  progress: OpeningProgress;
  /** Read this browser's copy again, e.g. after the player changed. */
  refresh: () => void;
  /** Store a run from memory, here and in the account. */
  record: (id: string, clean: boolean) => void;
  /** Exchange lines with the account. Does nothing for guests. Never throws; false when an account couldn't be reached. */
  sync: (options?: { onlyUnsent?: boolean }) => Promise<boolean>;
}

export const signedIn = () => {
  const { user, sessionKnown } = useUserStore.getState();
  return (
    Boolean(user) &&
    user?.id !== 'guest' &&
    (sessionKnown || !process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY)
  );
};

let running: Promise<boolean> | null = null;

async function exchange(onlyUnsent: boolean, show: (progress: OpeningProgress) => void): Promise<boolean> {
  const owner = currentOwner();
  const sent = unsentLines(readProgress(owner));
  if (onlyUnsent && sent.length === 0) return true;
  try {
    const res = await postJson('/api/openings', { owner, lines: sent });
    if (!res.ok) return false; // still marked unsent, so the next sync tries again
    const { lines } = (await res.json()) as { lines: SyncedLine[] };
    // Read again: a run may have finished, here or in another tab, in the meantime.
    const merged = mergeServer(readProgress(owner), lines, sent);
    writeProgress(owner, merged);
    if (currentOwner() === owner) show(merged);
    return true;
  } catch {
    return false; // no connection: same as above
  }
}

export const useOpeningStore = create<OpeningStore>()((set, get) => ({
  progress: {},

  refresh: () => set({ progress: readProgress(currentOwner()) }),

  record: (id, clean) => {
    const owner = currentOwner();
    // `progress` covers a browser that can't store anything.
    const saved = { ...get().progress, ...readProgress(owner) };
    const progress = { ...saved, [id]: afterRun(saved[id], clean, Date.now()) };
    writeProgress(owner, progress);
    set({ progress });
    void get().sync({ onlyUnsent: true });
  },

  sync: async ({ onlyUnsent = false } = {}) => {
    const isGuest = () => currentOwner() === 'guest';
    if (!signedIn()) return isGuest();
    const mine = (running ?? Promise.resolve(true)).then(() =>
      signedIn() ? exchange(onlyUnsent, (progress) => set({ progress })) : isGuest()
    );
    running = mine;
    const reached = await mine;
    if (running === mine) running = null;
    return reached;
  },
}));
