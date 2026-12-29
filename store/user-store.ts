import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { postJson } from '@/lib/api-write';
import type { User, UserStats, DailyActivity } from '@/types/user';
import { rebaseStats, sameActivity } from '@/lib/user/rebase-stats';
import { liveStreak, streakAfterActivity } from '@/lib/streak';

/**
 * User state store for tracking progress, stats, and streaks
 */

interface UserState {
  // User data
  user: User | null;
  isLoading: boolean;
  /** The server has answered who this is since the page opened. */
  authChecked: boolean;
  /** It said whose session this is, so an account's data can be sent. */
  sessionKnown: boolean;

  /** Stats changed since the server last confirmed them (offline, or mid-save). */
  unsavedStats: boolean;
  /** The last stats the server and this browser agreed on. */
  syncedStats: UserStats | null;
  /** The last stats sent, in case they arrived but the answer didn't. */
  sentStats: UserStats | null;

  // Current session
  sessionStartTime: Date | null;
  puzzlesSolvedToday: number;
  lessonsCompletedToday: number;
  gamesPlayedToday: number;

  // Puzzle Rush best score per mode (localStorage; merged with server best).
  puzzleRushBest: Record<string, number>;
}

interface UserActions {
  // User management
  setUser: (user: User | null) => void;
  updateStats: (stats: Partial<UserStats>) => void;

  // Session tracking
  startSession: () => void;
  endSession: () => void;

  // Activity tracking
  recordPuzzleSolved: (success: boolean) => void;
  recordLessonCompleted: () => void;
  recordGamePlayed: (result: 'win' | 'loss' | 'draw') => void;

  // Puzzle Rush: record a finished run; returns the new local best for the mode.
  recordPuzzleRushScore: (mode: string, score: number) => number;

  // Streak management
  updateStreak: () => void;

  // Utility
  /** `signedIn` is what Clerk says; without it a 401 means signed out. */
  fetchUser: (signedIn?: boolean) => Promise<void>;
  saveProgress: () => Promise<void>;
}

const defaultStats: UserStats = {
  estimatedElo: 800,
  gamesPlayed: 0,
  gamesWon: 0,
  gamesLost: 0,
  gamesDraw: 0,
  winRate: 0,
  puzzlesSolved: 0,
  puzzlesFailed: 0,
  puzzleSuccessRate: 0,
  puzzleStreak: 0,
  bestPuzzleStreak: 0,
  currentStreak: 0,
  longestStreak: 0,
  lastActiveAt: new Date(),
};

// Create a default guest user
const createGuestUser = (): User => ({
  id: 'guest',
  username: 'guest',
  displayName: 'Guest',
  createdAt: new Date(),
  stats: { ...defaultStats },
});

export const useUserStore = create<UserState & UserActions>()(
  persist(
    (set, get) => ({
      user: null,
      isLoading: false,
      authChecked: false,
      sessionKnown: false,
      unsavedStats: false,
      syncedStats: null,
      sentStats: null,
      sessionStartTime: null,
      puzzlesSolvedToday: 0,
      lessonsCompletedToday: 0,
      gamesPlayedToday: 0,
      puzzleRushBest: {},

      setUser: (user) => set({ user }),

      updateStats: (newStats) => {
        const { user } = get();
        if (!user) return;

        const updatedStats = { ...user.stats, ...newStats };

        // Recalculate derived stats
        if (updatedStats.gamesPlayed > 0) {
          updatedStats.winRate = Math.round(
            (updatedStats.gamesWon / updatedStats.gamesPlayed) * 100
          );
        }

        const totalPuzzles = updatedStats.puzzlesSolved + updatedStats.puzzlesFailed;
        if (totalPuzzles > 0) {
          updatedStats.puzzleSuccessRate = Math.round(
            (updatedStats.puzzlesSolved / totalPuzzles) * 100
          );
        }

        set({
          user: { ...user, stats: updatedStats },
        });
      },

      startSession: () => {
        set({ sessionStartTime: new Date() });

        // Initialize guest user if none exists
        if (!get().user) {
          set({ user: createGuestUser() });
        }

        // Check if it's a new day and reset daily counters
        const lastActive = get().user?.stats.lastActiveAt;
        const today = new Date();
        const isNewDay =
          !lastActive ||
          new Date(lastActive).toDateString() !== today.toDateString();

        if (isNewDay) {
          set({
            puzzlesSolvedToday: 0,
            lessonsCompletedToday: 0,
            gamesPlayedToday: 0,
          });
        }

        // A missed day ends the streak; show that now, not at the next activity.
        const stats = get().user?.stats;
        if (stats) {
          const streak = liveStreak(stats.currentStreak, new Date(stats.lastActiveAt), today);
          if (streak !== stats.currentStreak) get().updateStats({ currentStreak: streak });
        }
      },

      endSession: () => {
        const { sessionStartTime } = get();
        if (sessionStartTime) {
          // Calculate session duration
          const duration = Math.floor(
            (new Date().getTime() - sessionStartTime.getTime()) / 1000 / 60
          );
          // Could save this to the database
          console.log(`Session ended. Duration: ${duration} minutes`);
        }
        set({ sessionStartTime: null });
      },

      recordPuzzleSolved: (success) => {
        const { user } = get();
        if (!user) return;

        const stats = { ...user.stats };

        if (success) {
          stats.puzzlesSolved += 1;
          stats.puzzleStreak += 1;
          if (stats.puzzleStreak > stats.bestPuzzleStreak) {
            stats.bestPuzzleStreak = stats.puzzleStreak;
          }
          set((state) => ({ puzzlesSolvedToday: state.puzzlesSolvedToday + 1 }));
        } else {
          stats.puzzlesFailed += 1;
          stats.puzzleStreak = 0;
        }

        get().updateStats(stats);
        get().updateStreak();
        void get().saveProgress();
      },

      recordLessonCompleted: () => {
        set((state) => ({
          lessonsCompletedToday: state.lessonsCompletedToday + 1,
        }));
        get().updateStreak();
        void get().saveProgress();
      },

      recordGamePlayed: (result) => {
        const { user } = get();
        if (!user) return;

        const stats = { ...user.stats };
        stats.gamesPlayed += 1;

        switch (result) {
          case 'win':
            stats.gamesWon += 1;
            // Increase ELO on win (simplified)
            stats.estimatedElo = Math.min(3000, stats.estimatedElo + 10);
            break;
          case 'loss':
            stats.gamesLost += 1;
            // Decrease ELO on loss (simplified)
            stats.estimatedElo = Math.max(100, stats.estimatedElo - 10);
            break;
          case 'draw':
            stats.gamesDraw += 1;
            break;
        }

        set((state) => ({ gamesPlayedToday: state.gamesPlayedToday + 1 }));
        get().updateStats(stats);
        get().updateStreak();
        void get().saveProgress();
      },

      recordPuzzleRushScore: (mode, score) => {
        const current = get().puzzleRushBest[mode] ?? 0;
        const best = Math.max(current, score);
        if (best !== current) {
          set((state) => ({ puzzleRushBest: { ...state.puzzleRushBest, [mode]: best } }));
        }
        return best;
      },

      updateStreak: () => {
        const { user } = get();
        if (!user) return;

        const today = new Date();
        const newStreak = streakAfterActivity(
          user.stats.currentStreak,
          new Date(user.stats.lastActiveAt),
          today
        );

        const newLongestStreak = Math.max(newStreak, user.stats.longestStreak);

        get().updateStats({
          currentStreak: newStreak,
          longestStreak: newLongestStreak,
          lastActiveAt: today,
        });
      },

      fetchUser: async (signedIn = false) => {
        set({ isLoading: true });
        try {
          const response = await fetch('/api/user');
          if (response.ok) {
            const server = (await response.json()) as User;
            const { user, unsavedStats, syncedStats, sentStats } = get();
            const unsaved = unsavedStats && syncedStats !== null && user?.id === server.id;
            const base = sentStats && sameActivity(server.stats, sentStats) ? sentStats : syncedStats;
            const stats =
              unsaved && base ? rebaseStats(server.stats, base, user.stats) : server.stats;
            set({
              user: { ...server, stats },
              syncedStats: server.stats,
              unsavedStats: unsaved,
              sessionKnown: true,
            });
            if (unsaved) void get().saveProgress();
          } else if (response.status === 401 && !signedIn) {
            // Signed out: start a new guest. An existing guest keeps their stats.
            if (get().user?.id !== 'guest') {
              set({ user: createGuestUser(), unsavedStats: false, syncedStats: null, sentStats: null });
            }
            set({ sessionKnown: true });
            if (get().unsavedStats) void get().saveProgress();
          }
        } catch (error) {
          // Offline: keep what this browser already has.
          console.error('Failed to fetch user:', error);
        } finally {
          set({ isLoading: false, authChecked: true });
        }
      },

      saveProgress: async () => {
        const { user } = get();
        if (!user) return;

        const guest = user.id === 'guest';
        set({ unsavedStats: true });
        // Until the session is confirmed, `fetchUser` does this when it is.
        if (process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY && !guest && !get().sessionKnown) return;

        const sent = user.stats;
        set({ sentStats: sent });
        try {
          const res = await postJson('/api/user/progress', { ...sent, guest });
          if (!res.ok || get().user?.id !== user.id) return;
          set({ syncedStats: sent, unsavedStats: get().user?.stats !== sent });
        } catch (error) {
          console.error('Failed to save progress:', error);
        }
      },
    }),
    {
      name: 'chess-user-storage',
      partialize: (state) => ({
        user: state.user,
        puzzlesSolvedToday: state.puzzlesSolvedToday,
        lessonsCompletedToday: state.lessonsCompletedToday,
        gamesPlayedToday: state.gamesPlayedToday,
        puzzleRushBest: state.puzzleRushBest,
        unsavedStats: state.unsavedStats,
        syncedStats: state.syncedStats,
        sentStats: state.sentStats,
      }),
    }
  )
);
