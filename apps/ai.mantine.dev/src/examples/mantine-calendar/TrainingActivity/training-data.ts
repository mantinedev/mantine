import dayjs from 'dayjs';
import { getStartOfWeek, type DayOfWeek } from '@mantine/dates';

export type Sport = 'run' | 'ride' | 'swim';

export interface Session {
  id: string;
  /** `YYYY-MM-DD` */
  date: string;
  sport: Sport;
  /** Kilometers */
  distance: number;
  /** Minutes */
  minutes: number;
}

export interface TrainingData {
  sessions: Session[];
  byDay: Map<string, Session[]>;
  byWeek: Map<string, number>;
  distances: Map<string, number>;
  totalDistance: number;
  longestStreak: number;
  currentStreak: number;
  goalWeeks: number;
}

export const SPORT_LABEL: Record<Sport, string> = { run: 'Run', ride: 'Ride', swim: 'Swim' };
export const SPORT_ORDER: Sport[] = ['run', 'ride', 'swim'];
export const dateString = (date: dayjs.Dayjs) => date.format('YYYY-MM-DD');

export function overviewStart(today: string) {
  return dateString(dayjs(today).startOf('month').subtract(11, 'month'));
}

export function generateSessions(today: string): Session[] {
  const start = dayjs(overviewStart(today));
  const end = dayjs(today);
  const sessions: Session[] = [];
  const sports: Sport[] = ['run', 'ride', 'run', 'swim', 'run', 'ride', 'run'];

  for (
    let cursor = start, index = 0;
    !cursor.isAfter(end, 'day');
    cursor = cursor.add(1, 'day'), index += 1
  ) {
    const age = end.diff(cursor, 'day');
    if (
      (age >= 60 && age <= 76) ||
      (age >= 158 && age <= 178) ||
      (index * 13 + Math.floor(index / 9)) % 11 >= 7
    ) {
      continue;
    }

    const sport = sports[index % sports.length];
    const distance =
      sport === 'ride'
        ? 19 + (index % 8) * 4.3
        : sport === 'swim'
          ? 0.8 + (index % 5) * 0.25
          : 4.5 + (index % 12) * 0.9;
    const minutes = Math.round(distance * (sport === 'ride' ? 2.7 : sport === 'swim' ? 28 : 5.5));
    const date = dateString(cursor);
    sessions.push({ id: `${date}-1`, date, sport, distance: Number(distance.toFixed(1)), minutes });

    if (index % 17 === 0) {
      sessions.push({ id: `${date}-2`, date, sport: 'run', distance: 5.2, minutes: 30 });
    }
  }

  return sessions;
}

export function summarizeTraining(
  sessions: Session[],
  today: string,
  firstDayOfWeek: DayOfWeek
): TrainingData {
  const byDay = new Map<string, Session[]>();
  const byWeek = new Map<string, number>();
  const distances = new Map<string, number>();
  const start = overviewStart(today);
  let totalDistance = 0;

  for (const session of sessions) {
    if (session.date < start || session.date > today) {
      continue;
    }
    byDay.set(session.date, [...(byDay.get(session.date) ?? []), session]);
    distances.set(session.date, (distances.get(session.date) ?? 0) + session.distance);
    const week = getStartOfWeek(session.date, firstDayOfWeek);
    byWeek.set(week, (byWeek.get(week) ?? 0) + 1);
    totalDistance += session.distance;
  }

  let longestStreak = 0;
  let run = 0;
  for (let cursor = dayjs(start); !cursor.isAfter(today, 'day'); cursor = cursor.add(1, 'day')) {
    run = byDay.has(dateString(cursor)) ? run + 1 : 0;
    longestStreak = Math.max(run, longestStreak);
  }

  let currentStreak = 0;
  let cursor = byDay.has(today) ? dayjs(today) : dayjs(today).subtract(1, 'day');
  while (!cursor.isBefore(start, 'day') && byDay.has(dateString(cursor))) {
    currentStreak += 1;
    cursor = cursor.subtract(1, 'day');
  }

  return {
    sessions: sessions.filter(({ date }) => date >= start && date <= today),
    byDay,
    byWeek,
    distances,
    totalDistance,
    longestStreak,
    currentStreak,
    goalWeeks: [...byWeek.values()].filter((count) => count >= 4).length,
  };
}

export function distanceLevel(distance: number) {
  if (distance <= 0) {
    return 0;
  }
  if (distance < 10) {
    return 1;
  }
  if (distance < 25) {
    return 2;
  }
  if (distance < 50) {
    return 3;
  }
  return 4;
}

export function formatPace(session: Session) {
  if (session.sport === 'ride') {
    return `${(session.distance / (session.minutes / 60)).toFixed(1)} km/h`;
  }
  const seconds = Math.round(
    (session.minutes * 60) / (session.sport === 'swim' ? session.distance * 10 : session.distance)
  );
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')} ${session.sport === 'swim' ? '/100 m' : '/km'}`;
}
