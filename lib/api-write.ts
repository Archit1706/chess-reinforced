/**
 * POST to our own API. The first one waits for `/api/user`, which hands a new
 * visitor their guest cookie. Without that, two saves sent together (a finished
 * game and its stats) would each start a different guest and one would be lost.
 */

/** A weak signal can leave a request hanging; callers keep the data and retry. */
const TIMEOUT_MS = 12_000;

let ready: Promise<void> | null = null;

function guestReady(): Promise<void> {
  ready ??= fetch('/api/user', { signal: AbortSignal.timeout(TIMEOUT_MS) }).then(
    () => undefined,
    () => {
      ready = null; // offline: ask again next time
    }
  );
  return ready;
}

export async function postJson(url: string, body: unknown): Promise<Response> {
  await guestReady();
  return fetch(url, {
    method: 'POST',
    signal: AbortSignal.timeout(TIMEOUT_MS),
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
}
