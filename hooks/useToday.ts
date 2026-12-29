'use client';

import { useEffect, useMemo, useState } from 'react';
import { useLoad } from '@/hooks/useLoad';
import { loadJson } from '@/lib/load';
import { isDailyDone } from '@/lib/puzzles/daily-done';
import { loadSavedGame } from '@/lib/saved-game';
import { liveStreak } from '@/lib/streak';
import { buildPlan } from '@/lib/today/plan';
import type { NextLesson, TodayDTO } from '@/lib/today/types';
import { useUserStore } from '@/store/user-store';

const fetchToday = () => loadJson<TodayDTO>('/api/today');

/** Read after mount, so the first render matches the server's. */
function readBrowser() {
  const saved = loadSavedGame();
  return {
    now: new Date(),
    dailyDone: isDailyDone(),
    unfinishedGame: saved && { move: saved.game.moveNumber(), color: saved.playerColor },
  };
}

export function useToday(firstLesson: NextLesson | null) {
  const { state: server, retry } = useLoad(fetchToday);
  const stats = useUserStore((s) => s.user?.stats);
  const [browser, setBrowser] = useState<ReturnType<typeof readBrowser> | null>(null);

  // Again when the tab comes back: a puzzle may be solved, or the day over.
  useEffect(() => {
    const refresh = () => {
      if (document.visibilityState === 'visible') setBrowser(readBrowser());
    };
    refresh();
    document.addEventListener('visibilitychange', refresh);
    return () => document.removeEventListener('visibilitychange', refresh);
  }, []);

  return useMemo(() => {
    const now = browser?.now ?? new Date(0);
    const active = stats
      ? stats.gamesPlayed + stats.puzzlesSolved + stats.puzzlesFailed + stats.longestStreak > 0
      : false;
    const returning =
      active || (server.status === 'ok' && (server.data.lastLessonAt !== null || server.data.reviewsDue > 0));
    const lastActive = new Date(stats?.lastActiveAt ?? 0);
    return {
      ...buildPlan({
        server,
        firstLesson,
        returning,
        now,
        dailyDone: browser?.dailyDone ?? false,
        unfinishedGame: browser?.unfinishedGame ?? null,
      }),
      returning: returning || Boolean(browser?.unfinishedGame),
      failed: returning && server.status === 'error',
      retry,
      streak: browser && stats ? liveStreak(stats.currentStreak, lastActive, now) : 0,
      activeToday: lastActive.toDateString() === now.toDateString(),
    };
  }, [browser, firstLesson, retry, server, stats]);
}
