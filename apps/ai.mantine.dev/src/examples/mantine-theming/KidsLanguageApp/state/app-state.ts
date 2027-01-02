import { createContext, useContext } from 'react';
import { ALL_LESSONS, initialStars } from '../data/course';
import { FRIENDS, INITIAL_PROFILE, initialMinutes } from '../data/profile';

export type PageId = 'learn' | 'practice' | 'badges' | 'leaderboard' | 'profile';

export interface AppState {
  stars: Record<string, number>;
  /** Exercises done in the current lesson before it was closed */
  currentLessonProgress: number;
  xp: number;
  weekXp: number;
  gems: number;
  streak: number;
  practicedToday: boolean;
  minutes: { date: Date; minutes: number }[];
  dailyGoal: number;
  sounds: boolean;
  reminder: string;
}

export type AppAction =
  | {
      type: 'complete-lesson';
      lessonId: string;
      stars: number;
      xp: number;
      minutes: number;
      gems: number;
    }
  | { type: 'save-progress'; lessonId: string; done: number }
  | { type: 'settings'; settings: Partial<Pick<AppState, 'dailyGoal' | 'sounds' | 'reminder'>> };

export function createInitialState(): AppState {
  return {
    stars: initialStars(),
    currentLessonProgress: 3,
    xp: INITIAL_PROFILE.xp,
    weekXp: INITIAL_PROFILE.weekXp,
    gems: INITIAL_PROFILE.gems,
    streak: INITIAL_PROFILE.streak,
    practicedToday: INITIAL_PROFILE.practicedToday,
    minutes: initialMinutes(),
    dailyGoal: INITIAL_PROFILE.dailyGoal,
    sounds: true,
    reminder: '17:30',
  };
}

export function currentLessonId(stars: Record<string, number>) {
  return ALL_LESSONS.find((entry) => stars[entry.lesson.id] === undefined)?.lesson.id ?? null;
}

export function appReducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case 'complete-lesson': {
      const wasCurrent = currentLessonId(state.stars) === action.lessonId;
      const minutes = state.minutes.map((day, index) =>
        index === state.minutes.length - 1 ? { ...day, minutes: day.minutes + action.minutes } : day
      );
      return {
        ...state,
        stars: {
          ...state.stars,
          [action.lessonId]: Math.max(state.stars[action.lessonId] ?? 0, action.stars),
        },
        currentLessonProgress: wasCurrent ? 0 : state.currentLessonProgress,
        xp: state.xp + action.xp,
        weekXp: state.weekXp + action.xp,
        gems: state.gems + action.gems,
        streak: state.practicedToday ? state.streak : state.streak + 1,
        practicedToday: true,
        minutes,
      };
    }
    case 'save-progress':
      return currentLessonId(state.stars) === action.lessonId
        ? { ...state, currentLessonProgress: action.done }
        : state;
    case 'settings':
      return { ...state, ...action.settings };
    default:
      return state;
  }
}

export interface AppContextValue {
  state: AppState;
  dispatch: React.Dispatch<AppAction>;
  page: PageId;
  setPage: (page: PageId) => void;
  /** Opens the lesson full screen */
  openLesson: (lessonId: string) => void;
  openParentsArea: () => void;
}

export const AppContext = createContext<AppContextValue | null>(null);

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp must be used inside AppContext');
  }
  return ctx;
}

export function getLeaderboard(weekXp: number) {
  return [
    ...FRIENDS.map((f) => ({ ...f, isMe: false })),
    { id: 'me', name: 'Maya', avatar: '🐼', color: 'teal', weekXp, isMe: true },
  ]
    .sort((a, b) => b.weekXp - a.weekXp)
    .map((entry, index) => ({ ...entry, rank: index + 1 }));
}
