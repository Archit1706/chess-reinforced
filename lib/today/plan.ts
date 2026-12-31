/** Turns what we know about a player's day into the short list on the home page. */

import type { Loaded } from '@/lib/load';
import type { NextLesson, TodayDTO } from './types';

export interface PlanItem {
  id: 'game' | 'puzzle' | 'review' | 'openings' | 'endgames' | 'lesson';
  title: string;
  detail: string;
  /** `idle` has nothing to do, so it doesn't count towards the day. */
  state: 'todo' | 'done' | 'idle';
  href?: string;
}

export interface PlanInput {
  server: Loaded<TodayDTO> | { status: 'loading' };
  firstLesson: NextLesson | null;
  /** Has played, solved or learned something here before. */
  returning: boolean;
  dailyDone: boolean;
  unfinishedGame: { move: number; color: 'w' | 'b' } | null;
  /** Opening lines to repeat, as this browser knows them. */
  openings: { due: number; playedToday: boolean };
  /** The same for endgames, with the address of the one that has waited longest. */
  endgames: { due: number; playedToday: boolean; href?: string };
  now: Date;
}

const REVIEW_HREF = '/puzzles?tab=review';

function reviewItem(server: PlanInput['server'], returning: boolean): PlanItem {
  const base = { id: 'review', title: 'Review' } as const;
  if (server.status === 'ok' && server.data.reviewsDue > 0) {
    const n = server.data.reviewsDue;
    return {
      ...base,
      detail: n === 1 ? '1 puzzle is due again' : `${n} puzzles are due again`,
      state: 'todo',
      href: REVIEW_HREF,
    };
  }
  if (server.status === 'ok' || !returning) {
    return { ...base, detail: 'Nothing due. Puzzles you miss come back here.', state: 'idle' };
  }
  return server.status === 'loading'
    ? { ...base, detail: 'Checking what’s due…', state: 'idle' }
    : { ...base, detail: 'Couldn’t check what’s due. Open it to see.', state: 'idle', href: REVIEW_HREF };
}

/** Only for players who use the trainer, and only on days it has something to say. */
function openingsItem({ due, playedToday }: PlanInput['openings']): PlanItem[] {
  const base = { id: 'openings', title: 'Openings' } as const;
  if (due > 0) {
    const detail = due === 1 ? '1 opening line is due' : `${due} opening lines are due`;
    return [{ ...base, detail, state: 'todo', href: '/openings/practice' }];
  }
  return playedToday ? [{ ...base, detail: 'Practiced today. Nothing more is due.', state: 'done', href: '/openings' }] : [];
}

function endgamesItem({ due, playedToday, href = '/endgames' }: PlanInput['endgames']): PlanItem[] {
  const base = { id: 'endgames', title: 'Endgames' } as const;
  if (due > 0) {
    return [{ ...base, detail: due === 1 ? '1 endgame is due' : `${due} endgames are due`, state: 'todo', href }];
  }
  return playedToday ? [{ ...base, detail: 'Practiced today. Nothing more is due.', state: 'done', href: '/endgames' }] : [];
}

function lessonItem({ server, firstLesson, returning, now }: PlanInput): PlanItem {
  const base = { id: 'lesson', title: 'Next lesson' } as const;
  if (server.status !== 'ok' && returning) {
    const detail = server.status === 'loading' ? 'Finding your place…' : 'Carry on where you stopped';
    return { ...base, detail, state: 'todo', href: '/lessons' };
  }

  const lesson = server.status === 'ok' ? server.data.nextLesson : firstLesson;
  if (!lesson) {
    return { ...base, title: 'Lessons', detail: 'You’ve finished every one', state: 'done', href: '/lessons' };
  }
  const last = server.status === 'ok' ? server.data.lastLessonAt : null;
  if (last && new Date(last).toDateString() === now.toDateString()) {
    return { ...base, title: 'Lesson', detail: `Done. Next up: ${lesson.title}`, state: 'done', href: lesson.path };
  }
  return { ...base, detail: `${lesson.title}, about ${lesson.minutes} min`, state: 'todo', href: lesson.path };
}

export function buildPlan(input: PlanInput): { items: PlanItem[]; done: number; total: number } {
  const { server, returning, dailyDone, unfinishedGame } = input;
  const items: PlanItem[] = [
    {
      id: 'puzzle',
      title: 'Today’s puzzle',
      detail: dailyDone ? 'Solved. A new one comes tomorrow.' : 'One position, the same for everyone',
      state: dailyDone ? 'done' : 'todo',
      href: '/puzzles',
    },
    reviewItem(server, returning),
    ...openingsItem(input.openings),
    ...endgamesItem(input.endgames),
    lessonItem(input),
  ];
  if (unfinishedGame) {
    const { move, color } = unfinishedGame;
    items.unshift({
      id: 'game',
      title: 'Finish your game',
      detail: `Move ${move}, you’re ${color === 'w' ? 'White' : 'Black'}`,
      state: 'todo',
      href: '/play',
    });
  }
  const counted = items.filter((i) => i.state !== 'idle');
  return { items, done: counted.filter((i) => i.state === 'done').length, total: counted.length };
}
