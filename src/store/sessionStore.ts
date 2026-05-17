import { create } from 'zustand';
import type { Question } from '../engine/questionBuilder';

export interface AnswerRecord {
  questionIndex: number;
  countryCode: string;
  correct: boolean;
  selectedAnswer: string;
  correctAnswer: string;
  timeMs: number;
}

interface SessionState {
  regionKey: string | null;
  questions: Question[];
  currentIndex: number;
  score: number;
  streak: number;
  bestStreak: number;
  startedAt: number;
  answers: AnswerRecord[];
}

interface SessionStore extends SessionState {
  startSession: (regionKey: string, questions: Question[]) => void;
  recordAnswer: (record: AnswerRecord) => void;
  nextQuestion: () => void;
  reset: () => void;
}

const defaultState: SessionState = {
  regionKey: null,
  questions: [],
  currentIndex: 0,
  score: 0,
  streak: 0,
  bestStreak: 0,
  startedAt: 0,
  answers: [],
};

export const useSessionStore = create<SessionStore>((set, get) => ({
  ...defaultState,

  startSession: (regionKey, questions) =>
    set({
      ...defaultState,
      regionKey,
      questions,
      startedAt: Date.now(),
    }),

  recordAnswer: (record) => {
    const { score, streak, bestStreak, answers } = get();
    const newStreak = record.correct ? streak + 1 : 0;
    set({
      score: record.correct ? score + 1 : score,
      streak: newStreak,
      bestStreak: Math.max(bestStreak, newStreak),
      answers: [...answers, record],
    });
  },

  nextQuestion: () =>
    set((s) => ({ currentIndex: s.currentIndex + 1 })),

  reset: () => set(defaultState),
}));
