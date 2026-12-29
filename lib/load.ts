import { authSettled } from '@/lib/auth-settled';

/**
 * The outcome of loading a resource. Keeps "the request failed" apart from "it
 * doesn't exist", so pages never present a network error as missing data.
 */
export type Loaded<T> =
  | { status: 'ok'; data: T }
  | { status: 'not-found' }
  | { status: 'error' };

/** GET `url` as JSON. Never throws. */
export async function loadJson<T>(url: string): Promise<Loaded<T>> {
  try {
    await authSettled();
    const res = await fetch(url);
    if (res.status === 404) return { status: 'not-found' };
    if (!res.ok) throw new Error(`status ${res.status}`);
    return { status: 'ok', data: (await res.json()) as T };
  } catch (error) {
    console.warn(`Failed to load ${url}:`, error);
    return { status: 'error' };
  }
}
