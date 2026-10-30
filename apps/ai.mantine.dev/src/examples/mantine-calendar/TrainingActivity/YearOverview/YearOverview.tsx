import dayjs from 'dayjs';
import { Group, SimpleGrid, Stack, Text } from '@mantine/core';
import { Month } from '@mantine/dates';
import { formatDistance } from '../workouts';
import classes from './YearOverview.module.css';

/** Lower bounds of the 4 shading levels, km per day */
export const DISTANCE_LEVELS = [
  { min: 0, label: 'Under 10 km' },
  { min: 10, label: '10–25 km' },
  { min: 25, label: '25–50 km' },
  { min: 50, label: '50 km and more' },
];

export function getDistanceLevel(distance: number) {
  let level = 0;
  DISTANCE_LEVELS.forEach((item, index) => {
    if (distance >= item.min) {
      level = index + 1;
    }
  });
  return level;
}

export interface YearOverviewStats {
  totalDistance: number;
  workouts: number;
  longestStreak: number;
  currentStreak: number;
  weeksGoalMet: number;
  weeks: number;
}

interface YearOverviewProps {
  months: string[];
  distanceByDay: Map<string, number>;
  stats: YearOverviewStats;
}

const plural = (count: number, word: string) => `${count} ${count === 1 ? word : `${word}s`}`;

export function YearOverview({ months, distanceByDay, stats }: YearOverviewProps) {
  const getDayProps = (date: string) => {
    const distance = distanceByDay.get(date);
    if (!distance) {
      return {};
    }
    return {
      'data-level': getDistanceLevel(distance),
      title: `${dayjs(date).format('D MMMM')}: ${formatDistance(distance)}`,
    };
  };

  const items = [
    { label: 'Total distance', value: formatDistance(Math.round(stats.totalDistance)) },
    { label: 'Workouts', value: String(stats.workouts) },
    { label: 'Longest streak', value: plural(stats.longestStreak, 'day') },
    { label: 'Current streak', value: plural(stats.currentStreak, 'day') },
    { label: 'Weekly goal met', value: `${stats.weeksGoalMet} of ${plural(stats.weeks, 'week')}` },
  ];

  return (
    <Stack gap="lg">
      <SimpleGrid component="dl" cols={{ base: 2, sm: 3, md: 5 }} className={classes.stats}>
        {items.map((item) => (
          <div key={item.label}>
            <Text component="dt" size="sm">
              {item.label}
            </Text>
            <Text component="dd" fz="xl" fw={600} c="var(--mantine-color-bright)">
              {item.value}
            </Text>
          </div>
        ))}
      </SimpleGrid>

      <Group gap="md" aria-label="Distance per day" role="list">
        {DISTANCE_LEVELS.map((item, index) => (
          <Group key={item.label} gap={6} role="listitem">
            <span className={classes.swatch} data-level={index + 1} />
            <Text size="xs">{item.label}</Text>
          </Group>
        ))}
      </Group>

      <div className={classes.months}>
        {months.map((month) => (
          <Stack key={month} gap={4}>
            <Text size="sm" fw="var(--mantine-font-weight-medium)">
              {dayjs(month).format('MMMM YYYY')}
            </Text>
            <Month
              month={month}
              static
              hideOutsideDates
              fullWidth
              size="xs"
              weekendDays={[]}
              classNames={{ day: classes.day }}
              getDayProps={getDayProps}
            />
          </Stack>
        ))}
      </div>
    </Stack>
  );
}
