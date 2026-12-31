'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { SiteFooter } from '@/components/layout/SiteFooter';
import { HeroBoard } from '@/components/landing/HeroBoard';
import { Scoresheet } from '@/components/landing/Scoresheet';
import { Today } from '@/components/landing/Today';
import { useToday } from '@/hooks/useToday';
import type { EndgameRef } from '@/lib/endgames/types';
import type { NextLesson } from '@/lib/today/types';
import { PromotionPath } from '@/components/landing/PromotionPath';

const questions = [
  { href: '/guides/how-to-play-chess', label: 'How do you play chess?' },
  { href: '/guides/how-to-set-up-a-chess-board', label: 'How do you set up the board?' },
  { href: '/guides/best-chess-openings-for-beginners', label: 'Which opening should I learn first?' },
  { href: '/guides/fastest-checkmates', label: 'How do you win in four moves?' },
  { href: '/guides/how-to-get-better-at-chess', label: 'How do I get better?' },
  { href: '/guides/chess-ratings', label: 'What is a good rating?' },
];

interface Props {
  firstLesson: NextLesson | null;
  /** Every opening line taught, to tell which of the player's are due. */
  openingIds: string[];
  /** Every endgame position, for the same reason. */
  endgames: EndgameRef[];
}

export function Landing({ firstLesson, openingIds, endgames }: Props) {
  const plan = useToday(firstLesson, openingIds, endgames);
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
                {plan.returning ? (
                  <a href="#today">
                    Today: {plan.done} of {plan.total} done
                  </a>
                ) : (
                  <Link href="/lessons">Start learning</Link>
                )}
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

      <Today plan={plan} />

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

      <section className="container mx-auto grid gap-8 px-4 pb-20 sm:pb-28 lg:grid-cols-[1fr_1.4fr] lg:gap-14">
        <div>
          <h2 className="text-4xl font-extrabold sm:text-6xl">Asked at every board.</h2>
          <p className="mt-4 max-w-[36ch] text-lg text-muted-foreground">
            Short, straight answers, with positions you can try.
          </p>
          <Link
            href="/guides"
            className="mt-5 inline-block font-semibold underline decoration-signal decoration-4 underline-offset-8"
          >
            All chess guides
          </Link>
        </div>
        <ul className="border-t-2 border-foreground">
          {questions.map((q) => (
            <li key={q.href} className="border-b border-border">
              <Link
                href={q.href}
                className="block px-1 py-4 font-display text-xl font-bold tracking-[-0.03em] transition-colors hover:bg-signal hover:text-ink focus-visible:bg-signal focus-visible:text-ink focus-visible:outline-none sm:text-2xl"
              >
                {q.label}
              </Link>
            </li>
          ))}
        </ul>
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

      <SiteFooter flush />
    </div>
  );
}
