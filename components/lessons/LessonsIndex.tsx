'use client';

import React, { useEffect, useMemo } from 'react';
import Link from 'next/link';
import {
  BookOpen,
  Check,
  Clock,
  Swords,
  Castle,
  Crown,
  Target,
  Lightbulb,
  Zap,
  Sparkles,
  PenLine,
  Brain,
  Flame,
  Puzzle,
  PlayCircle,
  ArrowRight,
  Trophy,
  Compass,
  ListOrdered,
  type LucideIcon,
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { cn } from '@/lib/utils';
import { useUserStore } from '@/store/user-store';
import { fetchDoneLessons } from '@/lib/lessons/client';
import { useLoad } from '@/hooks/useLoad';
import { withProgress } from '@/lib/lessons/progress';
import type { ModuleDTO, LessonSummary } from '@/lib/lessons/types';

const ICONS: Record<string, LucideIcon> = {
  Swords,
  Target,
  Castle,
  Crown,
  BookOpen,
  Lightbulb,
  Zap,
  Sparkles,
  PenLine,
  Brain,
  Flame,
};

const levelColors: Record<string, string> = {
  beginner: 'bg-green-500',
  intermediate: 'bg-yellow-500',
  advanced: 'bg-orange-500',
};

function ModuleCard({ module }: { module: ModuleDTO }) {
  const Icon = (module.icon && ICONS[module.icon]) || BookOpen;
  const progress = module.totalCount > 0 ? (module.completedCount / module.totalCount) * 100 : 0;
  const totalMinutes = module.lessons.reduce((acc, l) => acc + l.estimatedMinutes, 0);

  return (
    <Card className="card-hover">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="h-12 w-12 rounded-lg bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center">
            <Icon className="h-6 w-6 text-primary-600" />
          </div>
          <Badge variant="secondary" className={cn('text-white capitalize', levelColors[module.level])}>
            {module.level}
          </Badge>
        </div>
        <CardTitle className="text-lg mt-4">{module.title}</CardTitle>
        <CardDescription>{module.description}</CardDescription>
        {module.totalCount > 0 && (
          <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
            <span className="flex items-center gap-1">
              <BookOpen className="h-3 w-3" />
              {module.totalCount} {module.totalCount === 1 ? 'lesson' : 'lessons'}
            </span>
            {totalMinutes > 0 && (
              <span className="flex items-center gap-1">
                <Clock className="h-3 w-3" />
                ~{totalMinutes} min
              </span>
            )}
          </div>
        )}
      </CardHeader>
      <CardContent>
        <div className="mb-4">
          <div className="flex justify-between text-sm mb-2">
            <span className="text-muted-foreground">Progress</span>
            <span className="font-medium">
              {module.completedCount}/{module.totalCount} lessons
            </span>
          </div>
          <Progress value={progress} className="h-2" />
        </div>

        <div className="space-y-2">
          {module.lessons.map((lesson) => (
            <Link
              key={lesson.id}
              href={`/lessons/${module.slug}/${lesson.slug}`}
              className="flex items-center justify-between p-2 rounded-lg transition-colors hover:bg-muted"
            >
              <div className="flex items-center gap-2">
                {lesson.completed ? (
                  <Check className="h-4 w-4 text-green-500 shrink-0" />
                ) : (
                  <div className="h-4 w-4 rounded-full border-2 border-muted-foreground shrink-0" />
                )}
                <span className={cn('text-sm', lesson.completed && 'text-muted-foreground line-through')}>
                  {lesson.title}
                </span>
              </div>
              <div className="flex items-center gap-1 text-xs text-muted-foreground shrink-0">
                <Clock className="h-3 w-3" />
                {lesson.estimatedMinutes}m
              </div>
            </Link>
          ))}
          {module.lessons.length === 0 && (
            <p className="text-sm text-muted-foreground text-center py-2">Lessons coming soon</p>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

/** First unfinished lesson (modules arrive in teaching order), or null if all done. */
function findNextLesson(
  modules: ModuleDTO[]
): { module: ModuleDTO; lesson: LessonSummary } | null {
  for (const mod of modules) {
    const lesson = mod.lessons.find((l) => !l.completed);
    if (lesson) return { module: mod, lesson };
  }
  return null;
}

/**
 * The "one obvious next action" hero: sends a first-timer straight into the
 * opening lesson and drops a returning learner back where they left off, with
 * overall progress alongside. Removes the "which of 13 modules do I click?"
 * friction. Pure client-side derivation — no extra fetch, works in guest mode.
 */
function ResumeHero({
  modules,
  completedLessons,
  totalLessons,
  overallProgress,
}: {
  modules: ModuleDTO[];
  completedLessons: number;
  totalLessons: number;
  overallProgress: number;
}) {
  const next = findNextLesson(modules);
  const started = completedLessons > 0;

  return (
    <Card className="mb-8 border-primary-200 dark:border-primary-800">
      <CardContent className="flex flex-col gap-6 pt-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          {next ? (
            <>
              <span className="inline-flex items-center gap-1.5 text-sm font-medium text-primary-600">
                <Sparkles className="h-4 w-4 shrink-0" />
                {started ? 'Pick up where you left off' : 'New to chess? Start here'}
              </span>
              <h2 className="mt-1 truncate text-2xl font-bold">{next.lesson.title}</h2>
              <p className="text-sm text-muted-foreground">
                {next.module.title} · about {next.lesson.estimatedMinutes} min
              </p>
              <Link
                href={`/lessons/${next.module.slug}/${next.lesson.slug}`}
                className="mt-4 block sm:inline-block"
              >
                <Button size="lg" className="w-full sm:w-auto">
                  <PlayCircle className="mr-2 h-5 w-5" />
                  {started ? 'Continue' : 'Start here'}
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
            </>
          ) : (
            <>
              <span className="inline-flex items-center gap-1.5 text-sm font-medium text-primary-600">
                <Trophy className="h-4 w-4 shrink-0" />
                Curriculum complete
              </span>
              <h2 className="mt-1 text-2xl font-bold">You&apos;ve finished every lesson 🎉</h2>
              <p className="text-sm text-muted-foreground">
                Keep it sharp — practise with puzzles or play a game.
              </p>
              <div className="mt-4 flex flex-col gap-2 sm:flex-row">
                <Link href="/puzzles">
                  <Button size="lg" className="w-full sm:w-auto">
                    <Puzzle className="mr-2 h-5 w-5" />
                    Solve puzzles
                  </Button>
                </Link>
                <Link href="/play">
                  <Button size="lg" variant="outline" className="w-full sm:w-auto">
                    <Swords className="mr-2 h-5 w-5" />
                    Play a game
                  </Button>
                </Link>
              </div>
            </>
          )}
        </div>

        <div className="shrink-0 sm:text-right">
          <div className="text-3xl font-bold text-primary-600">
            {Math.round(overallProgress)}%
          </div>
          <p className="text-sm text-muted-foreground">
            {completedLessons} of {totalLessons} lessons
          </p>
          <Progress value={overallProgress} className="mt-2 h-2 w-full sm:w-48" />
        </div>
      </CardContent>
    </Card>
  );
}

/** The curriculum comes with the page; only the reader's progress is fetched. */
export function LessonsIndex({ catalog }: { catalog: ModuleDTO[] }) {
  const { startSession } = useUserStore();
  const { state, retry } = useLoad(fetchDoneLessons);

  useEffect(() => {
    startSession();
  }, [startSession]);

  const modules = useMemo(
    () => withProgress(catalog, state.status === 'ok' ? state.data : null),
    [catalog, state]
  );

  const byLevel = (level: string) => modules.filter((m) => m.level === level);
  const totalLessons = modules.reduce((acc, m) => acc + m.totalCount, 0);
  const completedLessons = modules.reduce((acc, m) => acc + m.completedCount, 0);
  const overallProgress = totalLessons > 0 ? (completedLessons / totalLessons) * 100 : 0;
  const totalMinutes = modules.reduce(
    (acc, m) => acc + m.lessons.reduce((s, l) => s + l.estimatedMinutes, 0),
    0
  );
  const totalHours = Math.round(totalMinutes / 60);

  const renderGrid = (mods: ModuleDTO[]) => (
    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
      {mods.map((m) => (
        <ModuleCard key={m.id} module={m} />
      ))}
    </div>
  );

  const levels: { key: string; label: string; dot: string }[] = [
    { key: 'beginner', label: 'Beginner', dot: 'bg-green-500' },
    { key: 'intermediate', label: 'Intermediate', dot: 'bg-yellow-500' },
    { key: 'advanced', label: 'Advanced', dot: 'bg-orange-500' },
  ];

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl sm:text-4xl font-extrabold mb-2">Learn Chess</h1>
        <p className="text-muted-foreground">
          Free interactive lessons from your first pawn move to rook endgames. Read a little, then
          play it on the board.
        </p>
        {totalLessons > 0 && (
          <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground">
            <span>{modules.length} modules</span>
            <span aria-hidden="true">·</span>
            <span>{totalLessons} lessons</span>
            {totalHours > 0 && (
              <>
                <span aria-hidden="true">·</span>
                <span>~{totalHours} {totalHours === 1 ? 'hour' : 'hours'} of learning</span>
              </>
            )}
          </div>
        )}
      </div>

      {state.status === 'error' && (
        <p role="alert" className="mb-4 text-sm text-red-500">
          Your progress couldn&apos;t be loaded.{' '}
          <button onClick={retry} className="font-semibold underline underline-offset-4">
            Try again
          </button>
        </p>
      )}

      <ResumeHero
        modules={modules}
        completedLessons={completedLessons}
        totalLessons={totalLessons}
        overallProgress={overallProgress}
      />

      <Tabs defaultValue="all" className="mb-8">
        <TabsList className="grid w-full grid-cols-4 max-w-md">
          <TabsTrigger value="all">All</TabsTrigger>
          <TabsTrigger value="beginner">Beginner</TabsTrigger>
          <TabsTrigger value="intermediate">Intermediate</TabsTrigger>
          <TabsTrigger value="advanced">Advanced</TabsTrigger>
        </TabsList>

        <TabsContent value="all" className="mt-6">
          <div className="space-y-8">
            {levels.map(({ key, label, dot }) => {
              const mods = byLevel(key);
              if (mods.length === 0) return null;
              return (
                <div key={key}>
                  <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
                    <div className={cn('h-3 w-3 rounded-full', dot)} />
                    {label}
                  </h2>
                  {renderGrid(mods)}
                </div>
              );
            })}
          </div>
        </TabsContent>

        {levels.map(({ key }) => (
          <TabsContent key={key} value={key} className="mt-6">
            {renderGrid(byLevel(key))}
          </TabsContent>
        ))}
      </Tabs>

      {/* Practice tool — board-vision drill, complements the notation lesson. */}
      <Card className="mt-8">
        <CardContent className="flex flex-col items-start gap-4 pt-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <div className="hidden h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-primary-100 dark:bg-primary-900/30 sm:flex">
              <ListOrdered className="h-6 w-6 text-primary-600" />
            </div>
            <div>
              <h3 className="font-semibold">Opening Trainer</h3>
              <p className="text-sm text-muted-foreground">
                See why each opening move is played, then play the line from memory.
              </p>
            </div>
          </div>
          <Link href="/openings" className="w-full sm:w-auto">
            <Button variant="outline" className="w-full sm:w-auto">
              <ListOrdered className="mr-2 h-4 w-4" />
              Practise
            </Button>
          </Link>
        </CardContent>
      </Card>
      <Card className="mt-8">
        <CardContent className="flex flex-col items-start gap-4 pt-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <div className="hidden h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-primary-100 dark:bg-primary-900/30 sm:flex">
              <Castle className="h-6 w-6 text-primary-600" />
            </div>
            <div>
              <h3 className="font-semibold">Endgame Trainer</h3>
              <p className="text-sm text-muted-foreground">
                Play out the endings that decide games, with a warning when a win slips away.
              </p>
            </div>
          </div>
          <Link href="/endgames" className="w-full sm:w-auto">
            <Button variant="outline" className="w-full sm:w-auto">
              <Castle className="mr-2 h-4 w-4" />
              Practise
            </Button>
          </Link>
        </CardContent>
      </Card>
      <Card className="mt-8">
        <CardContent className="flex flex-col items-start gap-4 pt-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <div className="hidden h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-primary-100 dark:bg-primary-900/30 sm:flex">
              <Compass className="h-6 w-6 text-primary-600" />
            </div>
            <div>
              <h3 className="font-semibold">Coordinates Trainer</h3>
              <p className="text-sm text-muted-foreground">
                Learn to read the board fast — find as many squares as you can in 30 seconds.
              </p>
            </div>
          </div>
          <Link href="/coordinates" className="w-full sm:w-auto">
            <Button variant="outline" className="w-full sm:w-auto">
              <Compass className="mr-2 h-4 w-4" />
              Practise
            </Button>
          </Link>
        </CardContent>
      </Card>
    </div>
  );
}
