import { beforeEach, describe, expect, it, vi } from 'vitest';

const m = vi.hoisted(() => ({
  jar: new Map<string, string>(),
  user: null as { id: string } | null,
  claim: vi.fn(),
  createMany: vi.fn(async (_args: unknown) => ({ count: 1 })),
  findUnique: vi.fn(async (_args: unknown) => null as { id: string } | null),
  update: vi.fn(),
}));

vi.mock('next/headers', () => ({
  cookies: async () => ({
    get: (k: string) => (m.jar.has(k) ? { value: m.jar.get(k) } : undefined),
    set: (k: string, v: string) => void m.jar.set(k, v),
    delete: (k: string) => void m.jar.delete(k),
  }),
}));
vi.mock('@/lib/auth', () => ({ getOrCreateCurrentUser: async () => m.user }));
vi.mock('@/lib/user/claim-guest', () => ({ claimGuest: m.claim }));
vi.mock('@/lib/db', () => ({
  prisma: { user: { createMany: m.createMany, findUnique: m.findUnique, update: m.update } },
}));

import { ensureGuestToken, ensureViewerId, getSignedInUser, getViewerId, GUEST_COOKIE } from '@/lib/viewer';
import { saveCurrentUserStats } from '@/lib/user/repository';

beforeEach(() => {
  m.jar.clear();
  m.user = null;
  vi.clearAllMocks();
});

describe('guests', () => {
  it('reads without a cookie touch neither the cookie nor the database', async () => {
    expect(await getViewerId()).toBe('');
    expect(m.jar.size).toBe(0);
    expect(m.findUnique).not.toHaveBeenCalled();
  });

  it('keeps one guest per browser and stores only a hash of the token', async () => {
    const token = await ensureGuestToken();
    expect(await ensureGuestToken()).toBe(token);
    m.findUnique.mockResolvedValueOnce(null).mockResolvedValueOnce({ id: 'guest-row' });
    expect(await ensureViewerId()).toBe('guest-row');
    expect(m.createMany).toHaveBeenCalledTimes(1);
    expect(JSON.stringify(m.createMany.mock.calls)).not.toContain(token);
  });

  it('replaces a malformed cookie', async () => {
    m.jar.set(GUEST_COOKIE, 'guest');
    expect(await ensureGuestToken()).not.toBe('guest');
  });
});

describe('signing in', () => {
  beforeEach(async () => {
    await ensureGuestToken();
    m.user = { id: 'account' };
  });

  it('moves the guest in once and forgets the cookie', async () => {
    m.claim.mockResolvedValue({ id: 'account', gamesPlayed: 2 });
    expect(await getSignedInUser()).toMatchObject({ gamesPlayed: 2 });
    expect(m.jar.has(GUEST_COOKIE)).toBe(false);
    await getSignedInUser();
    expect(m.claim).toHaveBeenCalledTimes(1);
  });

  it('still works, and tries again later, when the move fails', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    m.claim.mockRejectedValue(new Error('database down'));
    expect(await getViewerId()).toBe('account');
    expect(m.jar.has(GUEST_COOKIE)).toBe(true);
  });

  it('never lets guest stats overwrite the account', async () => {
    m.claim.mockResolvedValue(null);
    expect(await saveCurrentUserStats({ gamesPlayed: 0 }, true)).toBeNull();
    m.user = null;
    expect(await saveCurrentUserStats({ gamesPlayed: 9 }, false)).toBeNull();
    expect(m.update).not.toHaveBeenCalled();
  });
});
