'use client';

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { PuzzleBoard, StatusPlate } from '@/components/chess';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useUserStore } from '@/store/user-store';
import { cn } from '@/lib/utils';
import {
  fetchDailyPuzzle,
  fetchRandomPuzzle,
  fetchThemes,
  fetchReviewPuzzles,
  recordPuzzleAttempt,
} from '@/lib/puzzles/client';
import { formatTheme } from '@/lib/puzzles/lichess';
import { isDailyDone, markDailyDone } from '@/lib/puzzles/daily-done';
import { fetchRushBest, submitRushScore } from '@/lib/puzzle-rush/client';
import type { NormalizedPuzzle } from '@/lib/puzzles/types';
import { Calendar, Play, RotateCcw, Target, Zap } from 'lucide-react';

// Rating bands so practice puzzles roughly track the user's level.
const PRACTICE_BAND = 250;
// Puzzle Rush duration (seconds) and its persistence key/mode.
const RUSH_DURATION = 300;
const RUSH_MODE = '5min' as const;
const TABS = ['daily', 'practice', 'rush', 'review'];

export function PuzzleTrainer() {
  const { user, recordPuzzleSolved, recordPuzzleRushScore, startSession } = useUserStore();
  const [currentTab, setCurrentTab] = useState('daily');

  // Puzzle data (fetched from /api/puzzles, with client fallback).
  const [dailyPuzzle, setDailyPuzzle] = useState<NormalizedPuzzle | null>(null);
  const [practicePuzzle, setPracticePuzzle] = useState<NormalizedPuzzle | null>(null);
  const [rushPuzzle, setRushPuzzle] = useState<NormalizedPuzzle | null>(null);
  const [loadingPractice, setLoadingPractice] = useState(false);
  const [dailyCompleted, setDailyCompleted] = useState(false);
  // Keeps the solved daily board on screen until the user leaves the tab.
  const [dailyOnBoard, setDailyOnBoard] = useState(false);

  // Theme filter for practice and the available theme list.
  const [practiceTheme, setPracticeTheme] = useState<string | null>(null);
  const [themes, setThemes] = useState<{ theme: string; count: number }[]>([]);

  // Spaced-repetition review queue.
  const [reviewQueue, setReviewQueue] = useState<NormalizedPuzzle[]>([]);
  const [reviewIndex, setReviewIndex] = useState(0);
  const [reviewDue, setReviewDue] = useState(0);
  const [reviewFailed, setReviewFailed] = useState(false);
  const [loadingReview, setLoadingReview] = useState(false);

  // Puzzle Rush state.
  const [rushActive, setRushActive] = useState(false);
  const [rushTime, setRushTime] = useState(300);
  const [rushScore, setRushScore] = useState(0);
  const [rushBestScore, setRushBestScore] = useState(0);
  const [rushNewBest, setRushNewBest] = useState(false);
  const [rushFinished, setRushFinished] = useState(false);

  // Per-puzzle timing for attempt logging.
  const puzzleStartRef = useRef<number>(Date.now());
  // Avoid showing the same puzzle twice in a row within a session.
  const seenRef = useRef<Set<string>>(new Set());
  // Guard so the Rush's end-of-round only fires once — a wrong move delays
  // endRush by 1.2s to let PuzzleBoard's red "Try again" flash render, and the
  // clock could tick to 0 during that window; both paths race unless gated.
  const rushFinishingRef = useRef(false);

  const ratingBand = useCallback((): { minRating?: number; maxRating?: number } => {
    const elo = user?.stats.estimatedElo;
    if (!elo) return {};
    return { minRating: elo - PRACTICE_BAND, maxRating: elo + PRACTICE_BAND };
  }, [user?.stats.estimatedElo]);

  const loadPractice = useCallback(
    async (theme: string | null) => {
      setLoadingPractice(true);
      try {
        const puzzle = await fetchRandomPuzzle({
          ...ratingBand(),
          theme: theme ?? undefined,
          exclude: Array.from(seenRef.current),
        });
        seenRef.current.add(puzzle.id);
        puzzleStartRef.current = Date.now();
        setPracticePuzzle(puzzle);
      } finally {
        setLoadingPractice(false);
      }
    },
    [ratingBand]
  );

  const loadReviews = useCallback(async () => {
    setLoadingReview(true);
    try {
      const queue = await fetchReviewPuzzles();
      setReviewFailed(!queue);
      setReviewQueue(queue?.puzzles ?? []);
      setReviewIndex(0);
      setReviewDue(queue?.due ?? 0);
    } finally {
      setLoadingReview(false);
    }
  }, []);

  // Initial load: session, daily puzzle, theme list, first practice puzzle, reviews.
  useEffect(() => {
    startSession();
    // Restore "daily done" if today's puzzle was already solved (persists across reloads).
    if (isDailyDone()) setDailyCompleted(true);
    // Links such as /puzzles?tab=review open a tab. Read here, not with
    // useSearchParams, so the page stays static.
    const tab = new URLSearchParams(window.location.search).get('tab');
    if (tab && TABS.includes(tab)) setCurrentTab(tab);
    fetchDailyPuzzle().then(setDailyPuzzle);
    fetchThemes().then(setThemes);
    loadPractice(null);
    loadReviews();
    // Seed the best score from the local store, then merge in the server best.
    setRushBestScore(useUserStore.getState().puzzleRushBest[RUSH_MODE] ?? 0);
    fetchRushBest().then((best) =>
      setRushBestScore((prev) => Math.max(prev, best[RUSH_MODE] ?? 0))
    );
    // Intentionally run once on mount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Finish a rush: persist the score locally (instant) and to the server (synced).
  const endRush = useCallback(
    (finalScore: number) => {
      setRushActive(false);
      setRushFinished(true);
      const localBest = recordPuzzleRushScore(RUSH_MODE, finalScore);
      setRushNewBest(finalScore > 0 && finalScore >= localBest && finalScore > rushBestScore);
      setRushBestScore((prev) => Math.max(prev, localBest));
      void submitRushScore(RUSH_MODE, finalScore).then((serverBest) => {
        if (serverBest != null) setRushBestScore((prev) => Math.max(prev, serverBest));
      });
    },
    [recordPuzzleRushScore, rushBestScore]
  );

  // Puzzle Rush timer.
  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;
    if (rushActive && rushTime > 0) {
      interval = setInterval(() => setRushTime((t) => t - 1), 1000);
    } else if (rushTime === 0 && rushActive && !rushFinishingRef.current) {
      // Time's up — no wrong-move animation to wait for, end immediately.
      rushFinishingRef.current = true;
      endRush(rushScore);
    }
    return () => clearInterval(interval);
  }, [rushActive, rushTime, rushScore, endRush]);

  const logAttempt = useCallback(
    (puzzle: NormalizedPuzzle | null, solved: boolean) => {
      if (!puzzle) return;
      const timeSpent = Math.round((Date.now() - puzzleStartRef.current) / 1000);
      recordPuzzleSolved(solved); // client-side stats/streak
      void recordPuzzleAttempt({ puzzleId: puzzle.id, solved, timeSpent }); // server log
    },
    [recordPuzzleSolved]
  );

  // === Daily ===
  const handleDailySolved = useCallback(() => {
    // Count the daily only once per UTC day — guard against re-farming via reload/retry.
    if (dailyCompleted) return;
    logAttempt(dailyPuzzle, true);
    setDailyOnBoard(true);
    setDailyCompleted(true);
    markDailyDone();
  }, [dailyPuzzle, logAttempt, dailyCompleted]);

  const handleDailyFailed = useCallback(() => {
    // Replaying the solved daily is just for fun; don't count slips.
    if (dailyCompleted) return;
    logAttempt(dailyPuzzle, false);
  }, [dailyPuzzle, logAttempt, dailyCompleted]);

  const changeTab = useCallback((tab: string) => {
    setCurrentTab(tab);
    setDailyOnBoard(false);
  }, []);

  // === Practice ===
  const handlePracticeSolved = useCallback(() => {
    logAttempt(practicePuzzle, true);
  }, [practicePuzzle, logAttempt]);

  const handlePracticeFailed = useCallback(() => {
    logAttempt(practicePuzzle, false);
  }, [practicePuzzle, logAttempt]);

  const handleNextPractice = useCallback(() => {
    loadPractice(practiceTheme);
  }, [loadPractice, practiceTheme]);

  const selectTheme = useCallback(
    (theme: string | null) => {
      setPracticeTheme(theme);
      changeTab('practice');
      loadPractice(theme);
    },
    [loadPractice, changeTab]
  );

  // === Rush ===
  const loadRush = useCallback(async () => {
    const puzzle = await fetchRandomPuzzle({ exclude: Array.from(seenRef.current) });
    seenRef.current.add(puzzle.id);
    puzzleStartRef.current = Date.now();
    setRushPuzzle(puzzle);
  }, []);

  const startRush = useCallback(async () => {
    seenRef.current.clear();
    rushFinishingRef.current = false;
    setRushScore(0);
    setRushTime(RUSH_DURATION);
    setRushNewBest(false);
    setRushActive(true);
    await loadRush();
  }, [loadRush]);

  const handleRushSolved = useCallback(() => {
    logAttempt(rushPuzzle, true);
    setRushScore((s) => s + 1);
    void loadRush();
  }, [rushPuzzle, logAttempt, loadRush]);

  // Delay the end-of-round so PuzzleBoard's red "Try again" flash (its own
  // 1s reset timer) renders BEFORE the board is unmounted and swapped for
  // the end-screen. Without this the wrong-move feedback is invisible — the
  // parent yanks the board away the instant onFailed fires.
  const handleRushFailed = useCallback(() => {
    if (rushFinishingRef.current) return;
    rushFinishingRef.current = true;
    logAttempt(rushPuzzle, false);
    const capturedScore = rushScore;
    setTimeout(() => endRush(capturedScore), 1200);
  }, [rushPuzzle, logAttempt, endRush, rushScore]);

  // === Review (spaced repetition) ===
  const reviewPuzzle = reviewQueue[reviewIndex] ?? null;

  const advanceReview = useCallback(() => {
    setReviewDue((d) => Math.max(0, d - 1));
    if (reviewIndex + 1 < reviewQueue.length) {
      setReviewIndex((i) => i + 1);
    } else {
      // Exhausted the batch — pull the next set of due puzzles.
      loadReviews();
    }
  }, [reviewIndex, reviewQueue.length, loadReviews]);

  // Solved: only log the attempt. Advancing waits for the user to click Next
  // (onSkip → handleSkipReview). Advancing here would unmount the puzzle board
  // instantly and hide the success banner — the whole point of review is to
  // sit with the correct answer for a moment.
  const handleReviewSolved = useCallback(() => {
    logAttempt(reviewPuzzle, true);
  }, [reviewPuzzle, logAttempt]);

  const handleReviewFailed = useCallback(() => {
    // Record the miss (reschedules it sooner); let the user retry on the board.
    logAttempt(reviewPuzzle, false);
  }, [reviewPuzzle, logAttempt]);

  const handleSkipReview = useCallback(() => {
    advanceReview();
  }, [advanceReview]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const stats = user?.stats || {
    puzzlesSolved: 0,
    puzzleStreak: 0,
    bestPuzzleStreak: 0,
    puzzleSuccessRate: 0,
  };

  const modes = [
    { id: 'daily', name: 'Daily', note: dailyCompleted ? 'Done for today' : 'One a day', Icon: Calendar },
    { id: 'practice', name: 'Practice', note: 'At your level', Icon: Target },
    { id: 'rush', name: 'Rush', note: rushBestScore > 0 ? `Best: ${rushBestScore}` : 'Five minutes', Icon: Zap },
    { id: 'review', name: 'Review', note: reviewDue > 0 ? `${reviewDue} due` : reviewFailed ? 'Not loaded' : 'Nothing due', Icon: RotateCcw },
  ];

  const statLine = [
    { label: 'solved', value: stats.puzzlesSolved },
    { label: 'success', value: `${stats.puzzleSuccessRate}%` },
    { label: 'in a row', value: stats.puzzleStreak },
    { label: 'best run', value: stats.bestPuzzleStreak },
  ];

  const themePicker = themes.length > 0 && (
    <section aria-label="Practice a theme" className="border-t border-border pt-4">
      <h2 className="text-lg font-bold">Practice a theme</h2>
      <div className="mt-3 flex flex-wrap gap-2">
        {[{ theme: null, count: 0 }, ...themes.slice(0, 12)].map(({ theme, count }) => {
          const selected = currentTab === 'practice' && practiceTheme === theme;
          return (
            <button
              key={theme ?? 'any'}
              type="button"
              aria-pressed={selected}
              onClick={() => selectTheme(theme)}
              title={theme ? `${count} puzzles` : 'Puzzles of every kind'}
              className={cn(
                'h-9 rounded-md border px-3 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                selected
                  ? 'border-flood bg-flood text-white'
                  : 'border-border bg-card hover:bg-accent'
              )}
            >
              {theme ? formatTheme(theme) : 'Any'}
            </button>
          );
        })}
      </div>
    </section>
  );

  const tips = (
    <section aria-label="How to look" className="border-t border-border pt-4">
      <h2 className="text-lg font-bold">Stuck? Look in this order</h2>
      <ol className="mt-2 list-inside list-decimal space-y-1 text-sm text-muted-foreground marker:font-mono marker:text-foreground">
        <li>Checks, then captures, then threats</li>
        <li>Pieces that nothing defends</li>
        <li>What the reply will be, before you move</li>
      </ol>
    </section>
  );

  return (
    <div className="container mx-auto px-4 py-4 lg:py-6">
      <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-2">
        <h1 className="text-3xl font-extrabold sm:text-4xl">Puzzles</h1>
        <dl className="flex gap-5 text-sm sm:gap-7">
          {statLine.map(({ label, value }) => (
            <div key={label} className="flex flex-col-reverse sm:flex-row-reverse sm:items-baseline sm:gap-1.5">
              <dt className="text-xs text-muted-foreground sm:text-sm">{label}</dt>
              <dd className="font-display text-lg font-bold tabular-nums">{value}</dd>
            </div>
          ))}
        </dl>
      </div>

      <Tabs value={currentTab} onValueChange={changeTab}>
        <TabsList className="mt-3 grid h-auto w-full grid-cols-4 gap-0 rounded-md border border-border bg-card p-0 lg:mt-4">
          {modes.map(({ id, name, note, Icon }) => (
            <TabsTrigger
              key={id}
              value={id}
              className="group relative h-14 flex-col gap-0 rounded-none border-r border-border px-1 text-foreground last:border-r-0 hover:bg-accent data-[state=active]:bg-flood data-[state=active]:text-white data-[state=active]:shadow-none sm:flex-row sm:gap-3"
            >
              <Icon aria-hidden className="hidden h-5 w-5 sm:block" />
              <span className="flex flex-col items-center sm:items-start">
                <span className="font-semibold leading-tight">{name}</span>
                <span className="text-[11px] font-normal leading-tight text-muted-foreground group-data-[state=active]:text-white/90 sm:text-xs">
                  {note}
                </span>
              </span>
              <span
                aria-hidden
                className="absolute inset-x-0 bottom-0 hidden h-1 bg-signal group-data-[state=active]:block"
              />
            </TabsTrigger>
          ))}
        </TabsList>

        <TabsContent value="daily" className="mt-4">
          {dailyCompleted && !dailyOnBoard ? (
            <Poster title="Today’s puzzle is done." text="A new one arrives tomorrow. Until then, there are plenty more.">
              <Button size="lg" onClick={() => changeTab('practice')} className={POSTER_BUTTON}>
                Practice more puzzles
              </Button>
            </Poster>
          ) : dailyPuzzle ? (
            <PuzzleBoard
              key={dailyPuzzle.id}
              label="Puzzle of the day"
              fen={dailyPuzzle.fen}
              moves={dailyPuzzle.moves}
              rating={dailyPuzzle.rating}
              themes={dailyPuzzle.themes.map(formatTheme)}
              onSolved={handleDailySolved}
              onFailed={handleDailyFailed}
            >
              {dailyCompleted && (
                <Button className="h-11" onClick={() => changeTab('practice')}>
                  Practice more puzzles
                </Button>
              )}
              {tips}
              {themePicker}
            </PuzzleBoard>
          ) : (
            <BoardLoading />
          )}
        </TabsContent>

        <TabsContent value="practice" className="mt-4">
          {practicePuzzle && !loadingPractice ? (
            <PuzzleBoard
              key={practicePuzzle.id}
              label={practiceTheme ? `Practice: ${formatTheme(practiceTheme)}` : 'Practice at your level'}
              fen={practicePuzzle.fen}
              moves={practicePuzzle.moves}
              rating={practicePuzzle.rating}
              themes={practicePuzzle.themes.map(formatTheme)}
              onSolved={handlePracticeSolved}
              onFailed={handlePracticeFailed}
              onSkip={handleNextPractice}
            >
              {themePicker}
            </PuzzleBoard>
          ) : (
            <BoardLoading>{themePicker}</BoardLoading>
          )}
        </TabsContent>

        <TabsContent value="rush" className="mt-4">
          {!rushActive ? (
            <Poster
              title={
                !rushFinished
                  ? 'Five minutes. One mistake.'
                  : rushNewBest
                    ? `${rushScore} solved. New best!`
                    : `${rushScore} solved.`
              }
              text={
                !rushFinished
                  ? 'Solve as many puzzles as you can. The first wrong move ends the run.'
                  : `${rushTime === 0 ? 'Time ran out.' : 'A wrong move ended the run.'}${
                      rushBestScore > 0 && !rushNewBest ? ` Your best is ${rushBestScore}.` : ''
                    }`
              }
            >
              <Button size="lg" onClick={startRush} className={POSTER_BUTTON}>
                <Play className="mr-2 h-5 w-5" />
                {rushFinished ? 'Play again' : 'Start Rush'}
              </Button>
            </Poster>
          ) : rushPuzzle ? (
            <PuzzleBoard
              key={`rush-${rushPuzzle.id}`}
              label={
                <>
                  Rush, <span className="font-semibold tabular-nums">{rushScore} solved</span>
                </>
              }
              readout={
                <span
                  role="timer"
                  aria-label={`${formatTime(rushTime)} left`}
                  className={cn(
                    'block rounded-md px-3 py-1.5 font-mono text-2xl font-semibold tabular-nums lg:text-3xl',
                    rushTime < 30 ? 'bg-signal text-ink' : 'bg-ink/30'
                  )}
                >
                  {formatTime(rushTime)}
                </span>
              }
              fen={rushPuzzle.fen}
              moves={rushPuzzle.moves}
              rating={rushPuzzle.rating}
              onSolved={handleRushSolved}
              onFailed={handleRushFailed}
              themes={rushPuzzle.themes.map(formatTheme)}
              showRating={false}
              showHintButton={false}
              showRetryButton={false}
            >
              <p className="text-sm text-muted-foreground">
                One wrong move ends the run.
                {rushBestScore > 0 && ` Your best is ${rushBestScore}.`}
              </p>
            </PuzzleBoard>
          ) : (
            <BoardLoading />
          )}
        </TabsContent>

        <TabsContent value="review" className="mt-4">
          {loadingReview ? (
            <BoardLoading />
          ) : reviewPuzzle ? (
            <PuzzleBoard
              key={`review-${reviewPuzzle.id}`}
              label={`Review, ${reviewDue} due`}
              fen={reviewPuzzle.fen}
              moves={reviewPuzzle.moves}
              rating={reviewPuzzle.rating}
              themes={reviewPuzzle.themes.map(formatTheme)}
              onSolved={handleReviewSolved}
              onFailed={handleReviewFailed}
              onSkip={handleSkipReview}
              // Review is deliberate — user studies the final position
              // and clicks Next when ready, no timer-driven advance.
              autoAdvance={false}
            >
              <p className="text-sm text-muted-foreground">
                You missed this one before. Each time you solve it, it waits longer before coming
                back.
              </p>
              {tips}
            </PuzzleBoard>
          ) : reviewFailed ? (
            <Poster
              title="Reviews didn’t load."
              text="They need a connection. Anything you miss in the meantime is kept and added later."
            >
              <Button size="lg" onClick={loadReviews} className={POSTER_BUTTON}>
                Try again
              </Button>
            </Poster>
          ) : (
            <Poster
              title="Nothing to review."
              text="Puzzles you miss come back here a little later, so they stick."
            >
              <Button size="lg" onClick={() => changeTab('practice')} className={POSTER_BUTTON}>
                Practice puzzles
              </Button>
            </Poster>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}

const POSTER_BUTTON = 'bg-signal text-ink hover:bg-signal/85 focus-visible:ring-offset-flood';

/** Full-width panel for the moments without a board: start, finish, all done. */
function Poster({
  title,
  text,
  children,
}: {
  title: string;
  text: string;
  children: React.ReactNode;
}) {
  return (
    <div className="relative flex min-h-[24rem] items-center overflow-hidden rounded-md bg-flood px-6 py-12 text-white sm:px-12 lg:min-h-[calc(100dvh-16rem)]">
      <div aria-hidden className="poster-squares" />
      <div className="relative max-w-2xl">
        <h2 className="text-4xl font-extrabold leading-[1.05] sm:text-6xl">{title}</h2>
        <p className="mb-8 mt-4 max-w-md text-lg text-white/90">{text}</p>
        {children}
      </div>
    </div>
  );
}

/** Holds the page's shape while a puzzle loads, so nothing jumps. */
function BoardLoading({ children }: { children?: React.ReactNode }) {
  return (
    <div className="board-stage">
      <StatusPlate className="stage-head" title="Setting up…" detail="Finding a puzzle for you" />
      <div className="stage-board">
        <div className="board-placeholder aspect-square w-full opacity-60" />
      </div>
      <div className="stage-foot flex flex-col gap-4">
        <div className="h-11" />
        {children}
      </div>
    </div>
  );
}
