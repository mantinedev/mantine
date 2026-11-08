import { RingProgress, Surface, Text, Title } from '@mantine/core';
import { useApp } from '../../state/app-state';
import { WeekBars } from './WeekBars';
import classes from './DailyGoal.module.css';

export function DailyGoal() {
  const { state } = useApp();
  const today = state.minutes[state.minutes.length - 1].minutes;
  const goal = state.dailyGoal;
  const left = Math.max(goal - today, 0);
  const reached = left === 0;

  return (
    <Surface withBorder p="lg" component="section" aria-labelledby="goal-title">
      <Title order={3} id="goal-title" className={classes.title}>
        Daily goal
      </Title>
      <div className={classes.goal}>
        <RingProgress
          aria-label={`Daily goal: ${today} of ${goal} minutes`}
          size={112}
          thickness={12}
          roundCaps
          segments={goal}
          sections={[
            { value: Math.min(today / goal, 1) * 100, color: reached ? 'green' : 'brand' },
          ]}
          label={<Text className={classes.ringValue}>{today}</Text>}
          className={classes.ring}
        />
        <div className={classes.texts}>
          <Text className={classes.goalValue}>
            {today} of {goal} minutes
          </Text>
          <Text size="sm">
            {reached
              ? 'Goal reached, great work! 🎉'
              : `${left} more ${left === 1 ? 'minute' : 'minutes'} to reach today's goal`}
          </Text>
        </div>
      </div>
      <Text className={classes.weekTitle} id="week-title">
        This week
      </Text>
      <WeekBars days={state.minutes} goal={goal} />
    </Surface>
  );
}
