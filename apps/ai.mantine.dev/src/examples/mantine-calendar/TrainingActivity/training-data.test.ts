import dayjs from 'dayjs';
import {
  dateString,
  distanceLevel,
  formatPace,
  generateSessions,
  overviewStart,
  summarizeTraining,
} from './training-data';

const today = '2026-11-05';
const sessions = generateSessions(today);
const data = summarizeTraining(sessions, today, 1);

it('generates roughly 220 dated workouts across twelve months, including doubles and multiweek breaks', () => {
  expect(overviewStart(today)).toBe('2025-12-01');
  expect(sessions.length).toBeGreaterThanOrEqual(190);
  expect(sessions.length).toBeLessThanOrEqual(250);
  expect(sessions.every(({ date }) => date >= overviewStart(today) && date <= today)).toBe(true);
  expect([...data.byDay.values()].some((items) => items.length > 1)).toBe(true);
  const breakDate = dateString(dayjs(today).subtract(70, 'day'));
  expect(data.byDay.has(breakDate)).toBe(false);
});

it('counts the goal by workouts and only inside the overview', () => {
  expect(data.goalWeeks).toBe([...data.byWeek.values()].filter((count) => count >= 4).length);
  expect(data.totalDistance).toBeCloseTo(
    [...data.distances.values()].reduce((sum, value) => sum + value, 0)
  );
  const extra = summarizeTraining(
    [...sessions, { id: 'past', date: '2025-11-30', sport: 'run', distance: 10, minutes: 50 }],
    today,
    1
  );
  expect(extra.sessions).toHaveLength(sessions.length);
  expect(extra.totalDistance).toBe(data.totalDistance);
});

it('does not confuse an inactive today with a broken current streak', () => {
  const inactiveToday = Array.from({ length: 40 }, (_, offset) =>
    dateString(dayjs(today).subtract(offset, 'day'))
  ).find((date) => {
    const candidate = summarizeTraining(generateSessions(date), date, 1);
    return (
      !candidate.byDay.has(date) && candidate.byDay.has(dateString(dayjs(date).subtract(1, 'day')))
    );
  });
  expect(data.longestStreak).toBeGreaterThan(0);
  expect(data.currentStreak).toBeLessThanOrEqual(data.longestStreak);
  expect(inactiveToday).toBeDefined();
  expect(
    summarizeTraining(generateSessions(inactiveToday!), inactiveToday!, 1).currentStreak
  ).toBeGreaterThan(0);
});

it('leaves zero distance unshaded and uses four positive color levels', () => {
  expect([0, 0.1, 10, 25, 50].map(distanceLevel)).toEqual([0, 1, 2, 3, 4]);
});

it('uses discipline-specific pace units', () => {
  expect(formatPace({ id: 'r', date: today, sport: 'run', distance: 10, minutes: 50 })).toBe(
    '5:00 /km'
  );
  expect(formatPace({ id: 'b', date: today, sport: 'ride', distance: 30, minutes: 60 })).toBe(
    '30.0 km/h'
  );
  expect(formatPace({ id: 's', date: today, sport: 'swim', distance: 1, minutes: 25 })).toBe(
    '2:30 /100 m'
  );
});
