import dayjs from 'dayjs';
import isoWeek from 'dayjs/plugin/isoWeek';
import { Group, Stack, Text, ThemeIcon } from '@mantine/core';
import { DayOfWeek, getEndOfWeek, WeekPicker } from '@mantine/dates';
import {
  describeWorkouts,
  formatDistance,
  formatDuration,
  formatPace,
  Workout,
  WORKOUT_TYPE_ORDER,
  WORKOUT_TYPES,
} from '../workouts';
import classes from './WeekDetails.module.css';

dayjs.extend(isoWeek);

interface WeekDetailsProps {
  /** First day of the picked week */
  value: string;
  onChange: (weekStart: string) => void;
  minDate: string;
  maxDate: string;
  firstDayOfWeek: DayOfWeek;
  goal: number;
  workoutsByDay: Map<string, Workout[]>;
  countsByWeek: Map<string, number>;
}

const plural = (count: number, word: string) => `${count} ${count === 1 ? word : `${word}s`}`;

function formatWeekRange(start: string, end: string | Date | dayjs.Dayjs) {
  const from = dayjs(start);
  const to = dayjs(end);
  if (from.isSame(to, 'month')) {
    return `${from.format('D')}–${to.format('D MMMM YYYY')}`;
  }
  if (from.isSame(to, 'year')) {
    return `${from.format('D MMMM')} – ${to.format('D MMMM YYYY')}`;
  }
  return `${from.format('D MMMM YYYY')} – ${to.format('D MMMM YYYY')}`;
}

export function WeekDetails({
  value,
  onChange,
  minDate,
  maxDate,
  firstDayOfWeek,
  goal,
  workoutsByDay,
  countsByWeek,
}: WeekDetailsProps) {
  const weekEnd = getEndOfWeek(value, firstDayOfWeek);
  const count = countsByWeek.get(value) ?? 0;
  const left = Math.max(goal - count, 0);
  const days = Array.from({ length: 7 }, (_, index) =>
    dayjs(value).add(index, 'day').format('YYYY-MM-DD')
  ).filter((date) => workoutsByDay.has(date));

  return (
    <Stack gap="lg">
      <Stack gap="xs">
        <WeekPicker
          value={value}
          onChange={(weekStart) => weekStart && onChange(weekStart)}
          allowDeselect={false}
          defaultDate={value}
          minDate={minDate}
          maxDate={maxDate}
          firstDayOfWeek={firstDayOfWeek}
          weekendDays={[]}
          ariaLabels={{
            previousMonth: 'Previous month',
            nextMonth: 'Next month',
            previousYear: 'Previous year',
            nextYear: 'Next year',
            previousDecade: 'Previous decade',
            nextDecade: 'Next decade',
          }}
          classNames={{ weekControl: classes.weekControl }}
          renderDay={(date) => {
            const types = new Set(workoutsByDay.get(date)?.map((workout) => workout.type));
            return (
              <div className={classes.dayContent}>
                {dayjs(date).date()}
                <div className={classes.marks}>
                  {WORKOUT_TYPE_ORDER.filter((type) => types.has(type)).map((type) => (
                    <span key={type} className={classes.mark} data-type={type} />
                  ))}
                </div>
              </div>
            );
          }}
          getDayAriaLabel={(date) => {
            const label = dayjs(date).format('D MMMM YYYY');
            const workouts = workoutsByDay.get(date);
            return workouts ? `${label}: ${describeWorkouts(workouts)}` : `${label}: no workouts`;
          }}
          getWeekControlProps={(weekStart) => {
            const weekCount = countsByWeek.get(weekStart) ?? 0;
            const range = formatWeekRange(weekStart, getEndOfWeek(weekStart, firstDayOfWeek));
            const met = weekCount >= goal;
            return {
              'data-goal-met': met || undefined,
              'aria-label': `${range}: ${plural(weekCount, 'workout')}${met ? ', goal met' : ''}`,
            };
          }}
        />

        <Group gap="sm" className={classes.legend}>
          {WORKOUT_TYPE_ORDER.map((type) => (
            <Group key={type} gap={6}>
              <span className={classes.mark} data-type={type} />
              <Text size="xs">{WORKOUT_TYPES[type].label}</Text>
            </Group>
          ))}
          <Group gap={6}>
            <span className={classes.goalSample} />
            <Text size="xs">Goal met</Text>
          </Group>
        </Group>
      </Stack>

      <section aria-labelledby="training-week-title">
        <Stack gap="md">
          <div>
            <Text id="training-week-title" component="h2" className={classes.title}>
              Week {dayjs(value).isoWeek()} · {formatWeekRange(value, weekEnd)}
            </Text>
            <Text size="sm">
              {count} of {plural(goal, 'workout')} ·{' '}
              {left === 0 ? 'Weekly goal met' : `${plural(left, 'workout')} left to reach the goal`}
            </Text>
          </div>

          {days.length === 0 ? (
            <Text size="sm">No workouts this week</Text>
          ) : (
            days.map((date) => (
              <div key={date} className={classes.day}>
                <Text component="h3" size="sm" fw="var(--mantine-font-weight-medium)">
                  {dayjs(date).format('dddd, D MMMM')}
                </Text>
                <ul className={classes.list}>
                  {workoutsByDay.get(date)!.map((workout) => {
                    const type = WORKOUT_TYPES[workout.type];
                    return (
                      <li key={workout.id} className={classes.row}>
                        <ThemeIcon variant="default" size="lg" aria-hidden>
                          <type.icon size={18} color={`var(--mantine-color-${type.color}-text)`} />
                        </ThemeIcon>
                        <div className={classes.rowText}>
                          <Text size="sm" c="var(--mantine-color-bright)">
                            {type.label} · {formatDistance(workout.distance)}
                          </Text>
                          <Text size="xs">
                            {formatDuration(workout.duration)} · {formatPace(workout)}
                          </Text>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))
          )}
        </Stack>
      </section>
    </Stack>
  );
}
