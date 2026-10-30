import dayjs, { Dayjs } from 'dayjs';
import { IconBike, IconRun, IconSwimming } from '@tabler/icons-react';
import { DayOfWeek, getStartOfWeek } from '@mantine/dates';

export type WorkoutType = 'run' | 'ride' | 'swim';

export interface Workout {
  id: string;
  /** `YYYY-MM-DD` */
  date: string;
  type: WorkoutType;
  /** Kilometers */
  distance: number;
  /** Seconds */
  duration: number;
}

export const WORKOUT_TYPES: Record<
  WorkoutType,
  { label: string; icon: typeof IconRun; color: string }
> = {
  run: { label: 'Run', icon: IconRun, color: 'orange' },
  ride: { label: 'Ride', icon: IconBike, color: 'grape' },
  swim: { label: 'Swim', icon: IconSwimming, color: 'cyan' },
};

export const WORKOUT_TYPE_ORDER: WorkoutType[] = ['run', 'ride', 'swim'];

/** The overview starts on the first day of the month 11 months before the current one */
export function getOverviewStart(today: Dayjs = dayjs()) {
  return today.subtract(11, 'month').startOf('month').format('YYYY-MM-DD');
}

function createRandom(seed: number) {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Days before today on which the breaks start, and their length in days */
const BREAKS = [
  { start: 300, length: 18 },
  { start: 170, length: 24 },
  { start: 64, length: 15 },
];

function createWorkout(
  random: () => number,
  date: string,
  type: WorkoutType,
  index: number
): Workout {
  const between = (min: number, max: number) => min + random() * (max - min);

  if (type === 'run') {
    const distance = between(4, 16);
    return {
      id: `${date}-${index}`,
      date,
      type,
      distance: Math.round(distance * 10) / 10,
      duration: Math.round(distance * between(290, 370)),
    };
  }

  if (type === 'ride') {
    const distance = between(20, 75);
    return {
      id: `${date}-${index}`,
      date,
      type,
      distance: Math.round(distance * 10) / 10,
      duration: Math.round((distance / between(22, 31)) * 3600),
    };
  }

  const distance = between(1, 3);
  return {
    id: `${date}-${index}`,
    date,
    type,
    distance: Math.round(distance * 10) / 10,
    duration: Math.round(distance * 10 * between(105, 140)),
  };
}

function pickType(random: () => number): WorkoutType {
  const value = random();
  return value < 0.6 ? 'run' : value < 0.85 ? 'ride' : 'swim';
}

/** About 220 workouts from the first day of the overview to today, the same set for the same day */
export function generateWorkouts(today: Dayjs = dayjs()): Workout[] {
  const random = createRandom(Number(today.format('YYYYMMDD')));
  const start = dayjs(getOverviewStart(today));
  const totalDays = today.startOf('day').diff(start, 'day');
  const workouts: Workout[] = [];

  for (let offset = totalDays; offset >= 0; offset -= 1) {
    const inBreak = BREAKS.some(
      (item) => offset <= item.start && offset > item.start - item.length
    );
    // The last days are active so the current streak is visible
    const active = offset <= 3 || (!inBreak && random() < 0.64);
    if (!active) {
      continue;
    }

    const date = today.subtract(offset, 'day').format('YYYY-MM-DD');
    const first = pickType(random);
    workouts.push(createWorkout(random, date, first, 0));

    if (random() < 0.12) {
      const second = first === 'swim' ? 'run' : 'swim';
      workouts.push(createWorkout(random, date, second, 1));
    }
  }

  return workouts;
}

export function groupByDay(workouts: Workout[]) {
  const map = new Map<string, Workout[]>();
  for (const workout of workouts) {
    const list = map.get(workout.date);
    if (list) {
      list.push(workout);
    } else {
      map.set(workout.date, [workout]);
    }
  }
  return map;
}

export function countByWeek(workouts: Workout[], firstDayOfWeek: DayOfWeek) {
  const map = new Map<string, number>();
  for (const workout of workouts) {
    const weekStart = getStartOfWeek(workout.date, firstDayOfWeek);
    map.set(weekStart, (map.get(weekStart) ?? 0) + 1);
  }
  return map;
}

export function getStreaks(activeDays: Set<string>, today: Dayjs = dayjs()) {
  const sorted = [...activeDays].sort();
  let longest = 0;
  let run = 0;
  let previous: string | null = null;
  for (const date of sorted) {
    run = previous !== null && dayjs(date).diff(previous, 'day') === 1 ? run + 1 : 1;
    longest = Math.max(longest, run);
    previous = date;
  }

  // A streak that ended yesterday is still current until today is over
  let day = activeDays.has(today.format('YYYY-MM-DD')) ? today : today.subtract(1, 'day');
  let current = 0;
  while (activeDays.has(day.format('YYYY-MM-DD'))) {
    current += 1;
    day = day.subtract(1, 'day');
  }

  return { longest, current };
}

export function formatDistance(km: number) {
  return `${km.toLocaleString('en-US', { maximumFractionDigits: 1 })} km`;
}

export function formatDuration(seconds: number) {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const rest = seconds % 60;
  const pad = (value: number) => String(value).padStart(2, '0');
  return hours > 0 ? `${hours}:${pad(minutes)}:${pad(rest)}` : `${minutes}:${pad(rest)}`;
}

/** Runs: min/km, rides: km/h, swims: min/100 m */
export function formatPace(workout: Workout) {
  if (workout.type === 'ride') {
    return `${(workout.distance / (workout.duration / 3600)).toFixed(1)} km/h`;
  }

  const unit = workout.type === 'swim' ? 0.1 : 1;
  const seconds = Math.round(workout.duration / (workout.distance / unit));
  return `${formatDuration(seconds)} /${workout.type === 'swim' ? '100 m' : 'km'}`;
}

export function describeWorkouts(workouts: Workout[]) {
  return workouts
    .map((workout) => `${WORKOUT_TYPES[workout.type].label} ${formatDistance(workout.distance)}`)
    .join(', ');
}
