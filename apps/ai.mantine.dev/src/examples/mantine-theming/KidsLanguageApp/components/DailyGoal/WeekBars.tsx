import { Tooltip } from '@mantine/core';
import classes from './WeekBars.module.css';

interface WeekBarsProps {
  /** Minutes per day, oldest first, today last */
  days: { date: Date; minutes: number }[];
  goal: number;
}

const DAY_NAMES = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

/** Minutes of the current week, Monday to Sunday; days after today are empty */
export function WeekBars({ days, goal }: WeekBarsProps) {
  const today = days[days.length - 1].date;
  const weekdayIndex = (today.getDay() + 6) % 7; // Monday is 0
  const week = DAY_NAMES.map((name, index) => {
    const day = days[days.length - 1 - (weekdayIndex - index)];
    return {
      name,
      minutes: index <= weekdayIndex ? (day?.minutes ?? 0) : null,
      isToday: index === weekdayIndex,
    };
  });
  const max = Math.max(goal, ...week.map((d) => d.minutes ?? 0));
  const total = week.reduce((sum, d) => sum + (d.minutes ?? 0), 0);

  return (
    <div className={classes.root} role="group" aria-label={`Minutes this week: ${total} in total`}>
      <div className={classes.plot}>
        {/* Bar heights are data: passed as a CSS variable */}
        <div
          className={classes.goalLine}
          style={{ '--ratio': goal / max } as React.CSSProperties}
          aria-hidden
        >
          <span className={classes.goalLabel}>{goal}</span>
        </div>
        {week.map((day) => (
          <Tooltip
            key={day.name}
            label={
              day.minutes === null
                ? `${day.name}: not yet`
                : `${day.name}${day.isToday ? ' (today)' : ''}: ${day.minutes} min`
            }
            events={{ hover: true, focus: true, touch: true }}
          >
            <div
              className={classes.column}
              tabIndex={0}
              aria-label={
                day.minutes === null
                  ? `${day.name}: not yet`
                  : `${day.name}: ${day.minutes} minutes`
              }
            >
              {day.minutes !== null && (
                <div
                  className={classes.bar}
                  data-today={day.isToday || undefined}
                  style={{ '--ratio': day.minutes / max } as React.CSSProperties}
                />
              )}
            </div>
          </Tooltip>
        ))}
      </div>
      <div className={classes.labels} aria-hidden>
        {week.map((day) => (
          <span key={day.name} className={classes.label} data-today={day.isToday || undefined}>
            {day.name.slice(0, 1)}
          </span>
        ))}
      </div>
    </div>
  );
}
