import { create } from 'zustand';
import type { CardState } from '../engine/sm2';

const STORAGE_KEY = 'geokids_progress';

interface ProgressState {
  cardStates: Record<string, CardState>;
  totalXP: number;
  sessionsCompleted: number;
  currentStreak: number;
  lastPlayedDate: string;
}

interface ProgressStore extends ProgressState {
  updateCard: (code: string, state: CardState) => void;
  addXP: (amount: number) => void;
  incrementSessions: () => void;
  updateStreak: () => void;
  hydrate: () => void;
  persist: () => void;
}

const defaultState: ProgressState = {
  cardStates: {},
  totalXP: 0,
  sessionsCompleted: 0,
  currentStreak: 0,
  lastPlayedDate: '',
};

export const useProgressStore = create<ProgressStore>((set, get) => ({
  ...defaultState,

  updateCard: (code, state) =>
    set((s) => ({ cardStates: { ...s.cardStates, [code]: state } })),

  addXP: (amount) => set((s) => ({ totalXP: s.totalXP + amount })),

  incrementSessions: () =>
    set((s) => ({ sessionsCompleted: s.sessionsCompleted + 1 })),

  updateStreak: () => {
    const today = new Date().toISOString().split('T')[0];
    const { lastPlayedDate, currentStreak } = get();
    const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];

    if (lastPlayedDate === today) {
      // Already played today, no change
      return;
    } else if (lastPlayedDate === yesterday) {
      // Consecutive day
      set({ currentStreak: currentStreak + 1, lastPlayedDate: today });
    } else {
      // Streak broken
      set({ currentStreak: 1, lastPlayedDate: today });
    }
  },

  hydrate: () => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<ProgressState>;
        set({ ...defaultState, ...parsed });
      }
    } catch {
      // ignore parse errors
    }
  },

  persist: () => {
    const { cardStates, totalXP, sessionsCompleted, currentStreak, lastPlayedDate } = get();
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ cardStates, totalXP, sessionsCompleted, currentStreak, lastPlayedDate }),
      );
    } catch {
      // ignore storage errors
    }
  },
}));

// Hydrate on module load
useProgressStore.getState().hydrate();
