import ES from 'country-flag-icons/react/3x2/ES';

const DAY = 24 * 60 * 60 * 1000;

function startOfDay(date: Date) {
  const result = new Date(date);
  result.setHours(0, 0, 0, 0);
  return result;
}

export const TODAY = startOfDay(new Date());

export function daysAgo(days: number) {
  return new Date(TODAY.getTime() - days * DAY);
}

export const CHILD = {
  name: 'Maya',
  avatar: '🐼',
  avatarColor: 'teal',
  language: 'Spanish',
  LanguageFlag: ES,
};

export const LEVEL_SIZE = 300;

export const INITIAL_PROFILE = {
  xp: 1840,
  weekXp: 310,
  gems: 245,
  // 12 days in a row, today's lesson not done yet
  streak: 12,
  practicedToday: false,
  dailyGoal: 15,
};

/** Minutes practiced on each of the last 14 days, oldest first, today last */
export function initialMinutes(): { date: Date; minutes: number }[] {
  // 13 days ago is the day before the streak started; today has 8 minutes so far
  const values = [0, 11, 16, 15, 9, 20, 15, 18, 12, 17, 15, 22, 14, 8];
  return values.map((minutes, index) => ({ date: daysAgo(values.length - 1 - index), minutes }));
}

export interface Friend {
  id: string;
  name: string;
  avatar: string;
  color: string;
  weekXp: number;
}

export const FRIENDS: Friend[] = [
  { id: 'sofia', name: 'Sofía', avatar: '🦊', color: 'orange', weekXp: 420 },
  { id: 'leo', name: 'Leo', avatar: '🦁', color: 'yellow', weekXp: 375 },
  { id: 'aiden', name: 'Aiden', avatar: '🐸', color: 'green', weekXp: 330 },
  { id: 'zoe', name: 'Zoe', avatar: '🐰', color: 'pink', weekXp: 260 },
  { id: 'ravi', name: 'Ravi', avatar: '🐯', color: 'grape', weekXp: 195 },
  { id: 'emma', name: 'Emma', avatar: '🐧', color: 'blue', weekXp: 140 },
];

export interface BadgeDef {
  id: string;
  title: string;
  description: string;
  emoji: string;
  earnedOn?: Date;
  progress?: { value: number; total: number; unit: string };
}

export function badges(streak: number): BadgeDef[] {
  return [
    {
      id: 'first-words',
      title: 'First words',
      description: 'Finish your first lesson',
      emoji: '🐣',
      earnedOn: daysAgo(41),
    },
    {
      id: 'week-streak',
      title: 'Week warrior',
      description: 'Practice 7 days in a row',
      emoji: '🔥',
      earnedOn: daysAgo(5),
    },
    {
      id: 'family-unit',
      title: 'Family star',
      description: 'Finish the Family unit',
      emoji: '🏡',
      earnedOn: daysAgo(2),
    },
    streak >= 14
      ? {
          id: 'two-weeks',
          title: 'Two-week streak',
          description: 'Practice 14 days in a row',
          emoji: '🚀',
          earnedOn: TODAY,
        }
      : {
          id: 'two-weeks',
          title: 'Two-week streak',
          description: 'Practice 14 days in a row',
          emoji: '🚀',
          progress: { value: streak, total: 14, unit: 'days' },
        },
    { id: 'food-unit', title: 'Little chef', description: 'Finish the Food unit', emoji: '🍳' },
    {
      id: 'perfect-5',
      title: 'Perfect five',
      description: 'Get 3 stars in 5 lessons in a row',
      emoji: '🌟',
    },
    { id: 'storyteller', title: 'Storyteller', description: 'Finish 5 story lessons', emoji: '📖' },
    { id: 'night-owl', title: 'Night owl', description: 'Finish a lesson after 7 pm', emoji: '🦉' },
  ];
}

export function levelOf(xp: number) {
  const level = Math.floor(xp / LEVEL_SIZE) + 1;
  return { level, inLevel: xp % LEVEL_SIZE, toNext: LEVEL_SIZE - (xp % LEVEL_SIZE) };
}
