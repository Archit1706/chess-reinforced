import { create } from 'zustand';
import { postJson } from '@/lib/api-write';
import { mergeOwn, readOwn, writeOwn, type OwnOpening, type StoredOpening } from '@/lib/openings/own';
import { currentOwner } from '@/lib/outbox';
import { signedIn } from '@/store/opening-store';

interface OwnOpeningsStore {
  /** Without the deleted ones. */
  openings: StoredOpening[];
  /** This browser's copy has been read. */
  ready: boolean;
  /** Read this browser's copy again, e.g. after the player changed. */
  refresh: () => void;
  /** Add an opening or replace the one with its slug. False when this browser can't store it. */
  save: (opening: Omit<OwnOpening, 'at' | 'deleted'>) => boolean;
  remove: (slug: string) => boolean;
  /** Exchange openings with the account. Does nothing for guests. Never throws; false when an account couldn't be reached. */
  sync: (options?: { onlyUnsent?: boolean }) => Promise<boolean>;
}

const live = (all: StoredOpening[]) => all.filter((o) => !o.deleted);
/** Unchanged openings stay the same objects, so their moves aren't read again. */
const reuse = (before: StoredOpening[], after: StoredOpening[]) =>
  after.map((o) => before.find((b) => b.slug === o.slug && b.at === o.at && b.unsent === o.unsent) ?? o);

let running: Promise<boolean> | null = null;

export const useOwnOpeningsStore = create<OwnOpeningsStore>()((set, get) => {
  const show = (all: StoredOpening[]) => set({ openings: reuse(get().openings, live(all)), ready: true });

  const change = (slug: string, next: (at: number) => StoredOpening): boolean => {
    const owner = currentOwner();
    const all = readOwn(owner);
    // Newer than what it replaces, even if this device's clock is behind.
    const changed = next(Math.max(Date.now(), (all.find((o) => o.slug === slug)?.at ?? 0) + 1));
    const stored = all.some((o) => o.slug === slug) ? all.map((o) => (o.slug === slug ? changed : o)) : [...all, changed];
    if (!writeOwn(owner, stored)) return false;
    show(stored);
    void get().sync({ onlyUnsent: true });
    return true;
  };

  const exchange = async (onlyUnsent: boolean): Promise<boolean> => {
    const owner = currentOwner();
    const sent = readOwn(owner).filter((o) => o.unsent);
    if (onlyUnsent && sent.length === 0) return true;
    try {
      const res = await postJson('/api/openings/own', { owner, openings: sent });
      if (!res.ok) return false; // still marked unsent, so the next sync tries again
      const { openings } = (await res.json()) as { openings: OwnOpening[] };
      // Read again: one may have changed, here or in another tab, in the meantime.
      const merged = mergeOwn(readOwn(owner), openings, sent);
      writeOwn(owner, merged);
      if (currentOwner() === owner) show(merged);
      return true;
    } catch {
      return false; // no connection: same as above
    }
  };

  return {
    openings: [],
    ready: false,
    refresh: () => show(readOwn(currentOwner())),
    save: ({ slug, name, side, lines }) => change(slug, (at) => ({ slug, name, side, lines, at, unsent: true })),
    remove: (slug) => change(slug, (at) => ({ slug, name: '', side: 'w', lines: [], at, deleted: true, unsent: true })),
    sync: async ({ onlyUnsent = false } = {}) => {
      const isGuest = () => currentOwner() === 'guest';
      if (!signedIn()) return isGuest();
      const mine = (running ?? Promise.resolve(true)).then(() => (signedIn() ? exchange(onlyUnsent) : isGuest()));
      running = mine;
      const reached = await mine;
      if (running === mine) running = null;
      return reached;
    },
  };
});
