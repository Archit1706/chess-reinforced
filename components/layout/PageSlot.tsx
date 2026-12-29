'use client';

/**
 * Goes between `<main>` and the page. The page can't render until the chunk for
 * app/error.tsx has loaded. If React has to wait for it directly inside a DOM
 * element while hydrating, it can lose its place, throw error #418 and redraw
 * the whole page. Waiting inside a component is safe.
 */
export function PageSlot({ children }: { children: React.ReactNode }) {
  return children;
}
