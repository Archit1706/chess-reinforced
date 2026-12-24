import { afterEach, describe, expect, it, vi } from 'vitest';
import { loadJson } from '@/lib/load';

const respond = (response: () => Promise<Response>) => vi.stubGlobal('fetch', vi.fn(response));

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('loadJson', () => {
  it('returns parsed data', async () => {
    respond(async () => Response.json([1]));
    expect(await loadJson('/x')).toEqual({ status: 'ok', data: [1] });
  });

  it('keeps a missing resource apart from a failure', async () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    respond(async () => new Response('', { status: 404 }));
    expect((await loadJson('/x')).status).toBe('not-found');
    respond(async () => new Response('', { status: 500 }));
    expect((await loadJson('/x')).status).toBe('error');
    respond(async () => {
      throw new TypeError('offline');
    });
    expect((await loadJson('/x')).status).toBe('error');
    respond(async () => new Response('<html>'));
    expect((await loadJson('/x')).status).toBe('error');
  });
});
