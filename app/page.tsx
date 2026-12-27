'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { LogoMark } from '@/components/layout/Logo';
import { HeroBoard } from '@/components/landing/HeroBoard';
import { Scoresheet } from '@/components/landing/Scoresheet';
import { PromotionPath } from '@/components/landing/PromotionPath';

const footerLinks = [
  { href: '/lessons', label: 'Lessons' },
  { href: '/puzzles', label: 'Puzzles' },
  { href: '/play', label: 'Play' },
  { href: '/analysis', label: 'Analysis' },
  { href: '/study', label: 'Study' },
  { href: '/dashboard', label: 'Progress' },
];

export default function HomePage() {
  const [solved, setSolved] = useState(false);

  return (
    <div>
      {/* The hero is a move, not a pitch: a real position the visitor can finish. */}
      <section className="relative isolate overflow-hidden bg-flood text-white">
        <div className="container mx-auto grid items-center gap-10 px-4 pb-10 pt-10 lg:min-h-[calc(100svh-4rem)] lg:grid-cols-[1.05fr_1fr] lg:gap-14 lg:py-10">
          <div className="relative z-10">
            <h1 className="hero-rise text-[clamp(4rem,11.5vw,10rem)] font-extrabold leading-[0.88] !tracking-[-0.038em]">
              {solved ? (
                <>
                  Check
                  <br />
                  mate.
                </>
              ) : (
                <>
                  Your
                  <br />
                  move.
                </>
              )}
            </h1>
            <p className="hero-rise mt-7 max-w-[34ch] text-lg leading-relaxed text-white/90 [animation-delay:90ms] sm:text-xl">
              Finish the game on this board, then learn how to reach it: lessons, puzzles and a
              real engine to play. All of it free.
            </p>
            <div className="hero-rise mt-8 flex flex-wrap gap-3 [animation-delay:180ms]">
              <Button asChild size="lg" className="bg-signal px-5 text-ink hover:bg-white sm:px-7">
                <Link href="/lessons">Start learning</Link>
              </Button>
              <Button
                asChild
                size="lg"
                variant="outline"
                className="border-2 border-white bg-flood px-5 text-white sm:px-7 hover:bg-white hover:text-ink"
              >
                <Link href="/play">Play the computer</Link>
              </Button>
            </div>
          </div>

          <div className="mx-auto w-full max-w-[min(34rem,calc(100svh-13rem))] min-w-0 max-lg:max-w-[30rem] lg:ml-auto lg:mr-0">
            <HeroBoard onSolved={setSolved} />
          </div>
        </div>
      </section>

      <section className="container mx-auto px-4 py-20 sm:py-28">
        <h2 className="text-4xl font-extrabold sm:text-6xl">Every move has a reply.</h2>
        <p className="mb-10 mt-4 max-w-[52ch] text-lg text-muted-foreground sm:mb-14">
          Each thing you do here sets up the next one, so practice turns into better games.
        </p>
        <Scoresheet />
      </section>

      <section className="container mx-auto px-4 pb-20 sm:pb-28">
        <h2 className="text-4xl font-extrabold sm:text-6xl">From pawn to queen.</h2>
        <p className="mb-10 mt-4 max-w-[52ch] text-lg text-muted-foreground sm:mb-14">
          Thirteen modules in three levels, with your progress marked lesson by lesson.
        </p>
        <PromotionPath />
      </section>

      <section className="bg-signal text-ink">
        <div className="container mx-auto grid items-end gap-8 px-4 py-16 sm:py-24 lg:grid-cols-[1.4fr_1fr]">
          <h2 className="text-5xl font-extrabold leading-[0.95] sm:text-7xl">
            No account. No&nbsp;fee. Just&nbsp;chess.
          </h2>
          <div>
            <p className="max-w-[40ch] text-lg leading-relaxed">
              Your progress saves in this browser. Sign up later if you want it on your other
              devices too.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Button asChild size="lg" className="bg-ink text-white hover:bg-flood">
                <Link href="/puzzles">Solve today’s puzzle</Link>
              </Button>
              <Button
                asChild
                size="lg"
                variant="outline"
                className="border-2 border-ink bg-transparent text-ink hover:bg-ink hover:text-white"
              >
                <Link href="/lessons/piece-movement/pawn-movement">Start with the pawn</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      <footer className="bg-ink py-12 text-white">
        <div className="container mx-auto flex flex-col gap-8 px-4 md:flex-row md:items-end md:justify-between">
          <div>
            <div className="flex items-center gap-2.5">
              <LogoMark className="h-8 w-8" />
              <span className="font-display text-lg font-extrabold tracking-[-0.04em]">
                Chess Reinforced
              </span>
            </div>
            <p className="mt-3 text-sm text-white/70">
              Engine by Stockfish. Puzzles from the Lichess open database.
            </p>
          </div>
          <nav aria-label="Footer" className="flex flex-wrap gap-x-6 gap-y-3 font-medium">
            {footerLinks.map((link) => (
              <Link key={link.href} href={link.href} className="hover:text-signal">
                {link.label}
              </Link>
            ))}
          </nav>
        </div>
      </footer>
    </div>
  );
}
