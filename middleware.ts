import { clerkMiddleware } from '@clerk/nextjs/server';
import { NextResponse } from 'next/server';

// Enable Clerk only when configured; otherwise pass requests through untouched
// so the app runs in anonymous guest mode without any keys.
const clerkEnabled = Boolean(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY);

export default clerkEnabled ? clerkMiddleware() : () => NextResponse.next();

export const config = {
  // API routes only: they are the only place the session is read on the server.
  // On pages, Clerk answers cookieless HTML requests with a redirect to its own
  // domain (its "handshake"), which sent search engines and AI crawlers away
  // from every page. The browser SDK handles sign-in on pages by itself.
  matcher: ['/(api|trpc)(.*)'],
};
