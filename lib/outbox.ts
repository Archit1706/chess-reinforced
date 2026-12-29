/**
 * Saves that survive being offline. Each one is written to localStorage before it
 * is sent, and leaves only when the server has answered, so a dropped connection
 * or a closed tab can't lose a finished game or lesson. Entries carry their own id
 * and time, which the server uses to ignore repeats and to date them correctly.
 *
 * Player stats are not queued here: `user-store` keeps and reconciles those.
 */

import { postJson } from '@/lib/api-write';
import { useUserStore } from '@/store/user-store';

const KEY = 'chess-outbox';
const MAX_ENTRIES = 500;
const MAX_AGE_MS = 30 * 24 * 60 * 60 * 1000;
/** Give up on an entry the server keeps failing on. */
const MAX_TRIES = 20;

export interface OutboxEntry {
  id: string;
  /** Local user id when it was made; an account's entries wait for that account. */
  owner: string;
  url: string;
  body: Record<string, unknown>;
  at: string;
  tries: number;
}

export type SaveResult<T> =
  | { status: 'saved'; data: T }
  /** Kept on this device; it will be sent later. */
  | { status: 'queued' }
  | { status: 'failed' };

let memory: OutboxEntry[] = []; // used when storage is unavailable

function read(): OutboxEntry[] {
  try {
    const raw = localStorage.getItem(KEY);
    const list: unknown = raw ? JSON.parse(raw) : [];
    return Array.isArray(list) ? (list as OutboxEntry[]) : [];
  } catch {
    return memory;
  }
}

function write(entries: OutboxEntry[]) {
  memory = entries;
  try {
    if (entries.length) localStorage.setItem(KEY, JSON.stringify(entries));
    else localStorage.removeItem(KEY);
  } catch {
    /* storage full or disabled: `memory` still has them for this visit */
  }
}

export const currentOwner = () => useUserStore.getState().user?.id ?? 'guest';

/** Entries for this player that haven't reached the server. */
export const pendingSaves = () => read().filter((e) => e.owner === currentOwner());

/**
 * An account's saves need its session confirmed first. A page opened offline has
 * an expired one, and the server would file them under a guest.
 */
function canSend(entry: OutboxEntry): boolean {
  if (entry.owner === 'guest') return true; // guests' saves follow them into an account
  const { user, sessionKnown } = useUserStore.getState();
  return entry.owner === user?.id && (sessionKnown || !process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY);
}

const isOffline = () => typeof navigator !== 'undefined' && navigator.onLine === false;

async function drain(results: Map<string, SaveResult<unknown>>) {
  const tried = new Set<string>();
  const drop = (id: string) => write(read().filter((e) => e.id !== id));

  while (!isOffline()) {
    const entry = read().find((e) => !tried.has(e.id) && canSend(e));
    if (!entry) return;
    tried.add(entry.id);

    if (Date.now() - Date.parse(entry.at) > MAX_AGE_MS || entry.tries >= MAX_TRIES) {
      drop(entry.id);
      continue;
    }
    let res: Response;
    try {
      res = await postJson(entry.url, { ...entry.body, id: entry.id, at: entry.at });
    } catch {
      return; // no connection: keep everything
    }
    if (res.ok) {
      results.set(entry.id, { status: 'saved', data: await res.json().catch(() => null) });
      drop(entry.id);
    } else if (res.status >= 500 || [401, 408, 429].includes(res.status)) {
      write(read().map((e) => (e.id === entry.id ? { ...e, tries: e.tries + 1 } : e)));
    } else {
      results.set(entry.id, { status: 'failed' }); // refused: sending it again won't help
      drop(entry.id);
    }
  }
}

const results = new Map<string, SaveResult<unknown>>();
let running: Promise<void> | null = null;

/** Send whatever is waiting. Safe to call at any time, from any tab. */
export function flushOutbox(): Promise<void> {
  if (!running) {
    if (read().length === 0) return Promise.resolve();
    const locks = typeof navigator !== 'undefined' ? navigator.locks : undefined;
    const run = () => drain(results);
    running = Promise.resolve(locks ? locks.request(KEY, run) : run()).finally(() => {
      running = null;
    });
  }
  return running;
}

/** POST `body`, keeping it on this device until the server has it. Never throws. */
export async function saveJson<T>(
  url: string,
  body: Record<string, unknown>,
  /** Drop an unsent save to the same address: only the latest matters. */
  { replace = false } = {}
): Promise<SaveResult<T>> {
  const entry: OutboxEntry = {
    id: crypto.randomUUID(),
    owner: currentOwner(),
    url,
    body,
    at: new Date().toISOString(),
    tries: 0,
  };
  const others = read().filter((e) => !(replace && e.url === url && e.owner === entry.owner));
  write([...others, entry].slice(-MAX_ENTRIES));

  // A send already under way may have finished looking before this was added.
  for (let i = 0; i < 2 && !results.has(entry.id); i++) await flushOutbox();
  const result = results.get(entry.id) ?? { status: 'queued' };
  results.delete(entry.id);
  return result as SaveResult<T>;
}
