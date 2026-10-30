import dayjs from 'dayjs';
import { useMemo, useState } from 'react';
import { getStartOfWeek, useDatesContext } from '@mantine/dates';
import { WeekDetails } from './WeekDetails/WeekDetails';
import {
  countByWeek,
  generateWorkouts,
  getOverviewStart,
  getStreaks,
  groupByDay,
  Workout,
} from './workouts';
import { YearOverview } from './YearOverview/YearOverview';
import classes from './TrainingActivity.module.css';

interface TrainingActivityProps {
  /** Workouts to show, generated from today when not set */
  workouts?: Workout[];
  /** Workouts per week */
  weeklyGoal?: number;
}

export function TrainingActivity({
  workouts: workoutsProp,
  weeklyGoal = 4,
}: TrainingActivityProps) {
  const [generatedWorkouts] = useState(() => (workoutsProp ? [] : generateWorkouts()));
  const workouts = workoutsProp ?? generatedWorkouts;
  const firstDayOfWeek = useDatesContext().getFirstDayOfWeek();
  const [today] = useState(() => dayjs().startOf('day'));
  const todayValue = today.format('YYYY-MM-DD');
  const overviewStart = getOverviewStart(today);
  const currentWeek = getStartOfWeek(todayValue, firstDayOfWeek);
  const [week, setWeek] = useState(currentWeek);

  const data = useMemo(() => {
    const workoutsByDay = groupByDay(workouts);
    const distanceByDay = new Map<string, number>();
    workoutsByDay.forEach((list, date) => {
      distanceByDay.set(
        date,
        list.reduce((sum, workout) => sum + workout.distance, 0)
      );
    });
    const countsByWeek = countByWeek(workouts, firstDayOfWeek);
    const streaks = getStreaks(new Set(workoutsByDay.keys()), today);
    const firstWeek = getStartOfWeek(overviewStart, firstDayOfWeek);

    return {
      workoutsByDay,
      distanceByDay,
      countsByWeek,
      stats: {
        totalDistance: workouts.reduce((sum, workout) => sum + workout.distance, 0),
        workouts: workouts.length,
        longestStreak: streaks.longest,
        currentStreak: streaks.current,
        weeksGoalMet: [...countsByWeek.values()].filter((count) => count >= weeklyGoal).length,
        weeks: dayjs(currentWeek).diff(firstWeek, 'week') + 1,
      },
    };
  }, [workouts, weeklyGoal, firstDayOfWeek, today, overviewStart, currentWeek]);

  const months = Array.from({ length: 12 }, (_, index) =>
    dayjs(overviewStart).add(index, 'month').format('YYYY-MM-DD')
  );

  return (
    <div className={classes.root}>
      <YearOverview months={months} distanceByDay={data.distanceByDay} stats={data.stats} />
      <WeekDetails
        value={week}
        onChange={setWeek}
        minDate={overviewStart}
        maxDate={todayValue}
        firstDayOfWeek={firstDayOfWeek}
        goal={weeklyGoal}
        workoutsByDay={data.workoutsByDay}
        countsByWeek={data.countsByWeek}
      />
    </div>
  );
}
