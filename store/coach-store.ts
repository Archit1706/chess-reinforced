import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { DEFAULT_COACH, type CoachLevel, type CoachSettings, type CoachStyle } from '@/lib/coach/settings';

interface CoachStore extends CoachSettings {
  /** Picking a level starts from that level's own choices. */
  setLevel: (level: CoachLevel | 'auto') => void;
  change: (changes: Partial<CoachStyle>) => void;
  resetCoach: () => void;
}

/** How the game review coach talks, kept on this device. */
export const useCoachStore = create<CoachStore>()(
  persist(
    (set) => ({
      ...DEFAULT_COACH,
      setLevel: (level) => set({ level, changes: {} }),
      change: (changes) => set((s) => ({ changes: { ...s.changes, ...changes } })),
      resetCoach: () => set(DEFAULT_COACH),
    }),
    { name: 'chess-coach' }
  )
);
