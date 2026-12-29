/**
 * POST to our own API. The first one waits for `/api/user`, which hands a new
 * visitor their guest cookie. Without that, two saves sent together (a finished
 * game and its stats) would each start a different guest and one would be lost.
 */

let ready: Promise<void> | null = null;

function guestReady(): Promise<void> {
  ready ??= fetch('/api/user').then(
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
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
}
