'use client';

import React, { useCallback } from 'react';
import Link from 'next/link';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, type LucideIcon } from 'lucide-react';

export interface Feature {
  icon: LucideIcon;
  title: string;
  description: string;
  /** Where the card takes you — every feature card is a real link. */
  href: string;
  cta: string;
}

/**
 * Landing-page feature card.
 *
 * Motion is layered so nothing competes: a staggered scroll-in reveal, then on
 * hover a lift, a cursor-tracking spotlight, a one-shot sheen sweep, a
 * chessboard watermark fade-in, and an animated icon tile. All CSS-driven
 * transforms sit behind Tailwind's `motion-safe:` variant and the reveal is
 * gated on `useReducedMotion`, so the whole thing goes still for users who ask
 * for reduced motion.
 */
export function FeatureCard({ feature, index }: { feature: Feature; index: number }) {
  const reduceMotion = useReducedMotion();
  const Icon = feature.icon;

  // Track the pointer as CSS custom properties written straight onto the node:
  // the spotlight follows the cursor with zero React re-renders.
  const handlePointerMove = useCallback((event: React.PointerEvent<HTMLElement>) => {
    const el = event.currentTarget;
    const rect = el.getBoundingClientRect();
    el.style.setProperty('--mx', `${event.clientX - rect.left}px`);
    el.style.setProperty('--my', `${event.clientY - rect.top}px`);
  }, []);

  return (
    <motion.div
      initial={reduceMotion ? false : { opacity: 0, y: 22 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{
        delay: index * 0.07,
        duration: 0.5,
        ease: [0.22, 0.9, 0.3, 1],
      }}
      className="h-full"
    >
      <Link
        href={feature.href}
        onPointerMove={handlePointerMove}
        className={[
          'group relative flex h-full flex-col overflow-hidden rounded-xl',
          'border border-border bg-card p-6 shadow',
          'transition-[transform,box-shadow,border-color] duration-300',
          'hover:border-primary-500/40 hover:shadow-xl',
          'motion-safe:hover:-translate-y-1.5',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500',
          'focus-visible:ring-offset-2 focus-visible:ring-offset-background',
        ].join(' ')}
      >
        {/* Cursor-tracking spotlight */}
        <span
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
          style={{
            background:
              'radial-gradient(240px circle at var(--mx, 50%) var(--my, 0px), rgba(34,197,94,0.14), transparent 70%)',
          }}
        />

        {/* Chessboard watermark, top-right */}
        <span
          aria-hidden
          className="pointer-events-none absolute -right-3 -top-3 h-28 w-28 rotate-12 text-primary-600 opacity-0 transition-opacity duration-500 group-hover:opacity-[0.09]"
          style={{
            backgroundImage:
              'linear-gradient(45deg, currentColor 25%, transparent 25%, transparent 75%, currentColor 75%), linear-gradient(45deg, currentColor 25%, transparent 25%, transparent 75%, currentColor 75%)',
            backgroundSize: '28px 28px',
            backgroundPosition: '0 0, 14px 14px',
            maskImage: 'linear-gradient(225deg, black, transparent 75%)',
            WebkitMaskImage: 'linear-gradient(225deg, black, transparent 75%)',
          }}
        />

        {/* Sheen sweep — one pass across the card on hover */}
        <span
          aria-hidden
          className="pointer-events-none absolute inset-y-0 -left-1/3 w-1/3 -skew-x-12 bg-gradient-to-r from-transparent via-white/10 to-transparent opacity-0 transition-[transform,opacity] duration-700 ease-out motion-safe:group-hover:translate-x-[420%] group-hover:opacity-100 dark:via-white/[0.07]"
        />

        {/* Icon tile */}
        <div className="relative mb-5">
          <span
            aria-hidden
            className="absolute inset-0 h-12 w-12 rounded-xl bg-primary-500/30 opacity-0 blur-lg transition-opacity duration-300 group-hover:opacity-100"
          />
          <div
            className={[
              'relative flex h-12 w-12 items-center justify-center rounded-xl',
              'bg-primary-100 ring-1 ring-primary-600/10 dark:bg-primary-900/30',
              'transition-all duration-300 ease-out',
              'group-hover:bg-primary-600 group-hover:ring-primary-500/40',
              'motion-safe:group-hover:scale-110 motion-safe:group-hover:-rotate-6',
            ].join(' ')}
          >
            <Icon className="h-6 w-6 text-primary-600 transition-colors duration-300 group-hover:text-white" />
          </div>
        </div>

        {/* Copy */}
        <h3 className="relative text-xl font-semibold leading-tight tracking-tight transition-colors duration-300 group-hover:text-primary-700 dark:group-hover:text-primary-400">
          {feature.title}
        </h3>
        <p className="relative mt-2 text-sm leading-relaxed text-muted-foreground">
          {feature.description}
        </p>

        {/* CTA — always visible (touch devices never hover), animates on hover */}
        <span className="relative mt-auto inline-flex items-center gap-1.5 pt-6 text-sm font-medium text-muted-foreground transition-colors duration-300 group-hover:text-primary-700 dark:group-hover:text-primary-400">
          {feature.cta}
          <ArrowRight className="h-4 w-4 transition-transform duration-300 motion-safe:group-hover:translate-x-1" />
        </span>
      </Link>
    </motion.div>
  );
}
