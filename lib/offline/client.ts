/** The browser's side of public/sw.js. */

import type { NormalizedPuzzle } from '@/lib/puzzles/types';

export interface OfflineBundle {
  lessons: { path: string; title: string }[];
  puzzles: NormalizedPuzzle[];
}

const PAGES = 'chess-pages'; // as in public/sw.js

export const offlineSupported = () =>
  typeof navigator !== 'undefined' && 'serviceWorker' in navigator && 'caches' in window;

let bundle: Promise<OfflineBundle | null> | null = null;

/** Lesson list and spare puzzles. Null when it was never downloaded. */
export function loadBundle(): Promise<OfflineBundle | null> {
  bundle ??= fetch('/offline/bundle.json')
    .then((res) => (res.ok ? (res.json() as Promise<OfflineBundle>) : null))
    .catch(() => null)
    .then((loaded) => {
      if (!loaded) bundle = null; // ask again next time
      return loaded;
    });
  return bundle;
}

async function ask(message: { type: string; path?: string }): Promise<boolean> {
  const { active } = await navigator.serviceWorker.ready;
  if (!active) return false;
  return new Promise((resolve) => {
    const { port1, port2 } = new MessageChannel();
    const timer = setTimeout(() => resolve(false), 60_000);
    port1.onmessage = (event) => {
      clearTimeout(timer);
      resolve(event.data === true);
    };
    active.postMessage(message, [port2]);
  });
}

export const keepPage = (path: string) => ask({ type: 'keep-page', path });
export const keepEngine = () => ask({ type: 'keep-engine' });

/** Paths of the pages kept on this device. */
export async function keptPages(): Promise<Set<string>> {
  if (!offlineSupported()) return new Set();
  try {
    const requests = await (await caches.open(PAGES)).keys();
    return new Set(requests.map((r) => new URL(r.url).pathname));
  } catch {
    return new Set();
  }
}

/** Download pages a few at a time. Returns how many couldn't be kept. */
export async function keepPages(paths: string[], onDone: () => void): Promise<number> {
  const queue = [...paths];
  let failed = 0;
  await Promise.all(
    Array.from({ length: 4 }, async () => {
      for (let path = queue.shift(); path; path = queue.shift()) {
        if (await keepPage(path)) onDone();
        else failed++;
      }
    })
  );
  return failed;
}

export async function forgetPages(paths: string[]): Promise<void> {
  const cache = await caches.open(PAGES);
  await Promise.all(paths.map((path) => cache.delete(path)));
}
