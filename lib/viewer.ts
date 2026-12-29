/**
 * Who a request belongs to: the signed-in user, or an anonymous guest.
 *
 * Each browser gets its own guest, identified by a random token in an HttpOnly
 * cookie. The database only holds a hash of the token, in `User.username`, and
 * only once the guest saves something, so visits and crawlers add no rows.
 * When a guest signs in, their progress moves into the account.
 */

import { createHash, randomUUID } from 'node:crypto';
import { cookies } from 'next/headers';
import type { User } from '@prisma/client';
import { getOrCreateCurrentUser } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { claimGuest } from '@/lib/user/claim-guest';

export const GUEST_COOKIE = 'chess_guest';
const ONE_YEAR_SECONDS = 365 * 24 * 60 * 60;
const TOKEN = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;

/** Matches no row, so reads for a visitor with nothing saved come back empty. */
const NOBODY = '';

export function guestUsername(token: string): string {
  return `guest:${createHash('sha256').update(token).digest('hex')}`;
}

async function readGuestToken(): Promise<string | null> {
  const token = (await cookies()).get(GUEST_COOKIE)?.value;
  return token && TOKEN.test(token) ? token : null;
}

/** This browser's guest token, issuing one on first use. */
export async function ensureGuestToken(): Promise<string> {
  const existing = await readGuestToken();
  if (existing) return existing;

  const token = randomUUID();
  (await cookies()).set(GUEST_COOKIE, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: ONE_YEAR_SECONDS,
  });
  return token;
}

/** The signed-in user, after moving in anything this browser saved as a guest. */
export async function getSignedInUser(): Promise<User | null> {
  const user = await getOrCreateCurrentUser();
  if (!user) return null;

  const token = await readGuestToken();
  if (!token) return user;
  try {
    const merged = await claimGuest(guestUsername(token), user.id);
    (await cookies()).delete(GUEST_COOKIE);
    return merged ?? user;
  } catch (error) {
    // The cookie stays, so the next request tries again.
    console.error('Moving guest progress into the account failed:', error);
    return user;
  }
}

async function findGuestId(token: string): Promise<string | null> {
  const guest = await prisma.user.findUnique({
    where: { username: guestUsername(token) },
    select: { id: true },
  });
  return guest?.id ?? null;
}

/** User id for reads. Never writes a row. */
export async function getViewerId(): Promise<string> {
  const user = await getSignedInUser();
  if (user) return user.id;

  const token = await readGuestToken();
  return (token && (await findGuestId(token))) || NOBODY;
}

/** Id of this browser's guest, creating the row when it first saves something. */
export async function ensureGuestId(): Promise<string> {
  const token = await ensureGuestToken();
  const existing = await findGuestId(token);
  if (existing) return existing;

  // A first game and its stats are saved together, so both may get here. Prisma's
  // `upsert` fails for the slower one; this leaves the conflict to Postgres.
  await prisma.user.createMany({
    data: [{ username: guestUsername(token), displayName: 'Guest' }],
    skipDuplicates: true,
  });
  const created = await findGuestId(token);
  if (!created) throw new Error('Guest was not created');
  return created;
}

/** User id for writes. */
export async function ensureViewerId(): Promise<string> {
  return (await getSignedInUser())?.id ?? ensureGuestId();
}
