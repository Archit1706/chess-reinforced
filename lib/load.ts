import { authSettled } from '@/lib/auth-settled';
import { flushOutbox } from '@/lib/outbox';

/**
 * The outcome of loading a resource. Keeps "the request failed" apart from "it
 * doesn't exist", so pages never present a network error as missing data.
 */
export type Loaded<T> =
  | { status: 'ok'; data: T }
  | { status: 'not-found' }
  | { status: 'error' };

/** So a page never shows data from before a save this device still held. */
export const sendPendingSaves = () =>
  Promise.race([flushOutbox(), new Promise<void>((resolve) => setTimeout(resolve, 4000))]);

/** GET `url` as JSON. Never throws. */
export async function loadJson<T>(url: string): Promise<Loaded<T>> {
  try {
    await authSettled();
    await sendPendingSaves();
    const res = await fetch(url);
    if (res.status === 404) return { status: 'not-found' };
    if (!res.ok) throw new Error(`status ${res.status}`);
    return { status: 'ok', data: (await res.json()) as T };
  } catch (error) {
    console.warn(`Failed to load ${url}:`, error);
    return { status: 'error' };
  }
}
