import dayjs from 'dayjs';
import isoWeek from 'dayjs/plugin/isoWeek';
import { useMemo, useState } from 'react';
import { Text } from '@mantine/core';
import { getEndOfWeek, getStartOfWeek, Month, useDatesContext, WeekPicker } from '@mantine/dates';
import {
  dateString,
  distanceLevel,
  formatPace,
  generateSessions,
  overviewStart,
  SPORT_LABEL,
  SPORT_ORDER,
  summarizeTraining,
  type Session,
} from './training-data';
import classes from './TrainingActivity.module.css';

dayjs.extend(isoWeek);

export function TrainingActivity({ today = dateString(dayjs()) }: { today?: string }) {
  const firstDayOfWeek = useDatesContext().getFirstDayOfWeek();
  const [sessions] = useState(() => generateSessions(today));
  const data = useMemo(
    () => summarizeTraining(sessions, today, firstDayOfWeek),
    [sessions, today, firstDayOfWeek]
  );
  const first = overviewStart(today);
  const [week, setWeek] = useState(() => getStartOfWeek(today, firstDayOfWeek));
  const months = Array.from({ length: 12 }, (_, index) =>
    dateString(dayjs(first).add(index, 'month'))
  );
  const weekEnd = getEndOfWeek(week, firstDayOfWeek);
  const weekSpan = dayjs(week).isSame(weekEnd, 'month')
    ? `${dayjs(week).format('D')}–${dayjs(weekEnd).format('D MMMM YYYY')}`
    : `${dayjs(week).format('D MMM')} – ${dayjs(weekEnd).format('D MMM YYYY')}`;
  const weekCount = data.byWeek.get(week) ?? 0;
  const weekDays = Array.from({ length: 7 }, (_, index) =>
    dateString(dayjs(week).add(index, 'day'))
  ).filter((date) => data.byDay.has(date));
  const stats = [
    ['Total distance', `${Math.round(data.totalDistance).toLocaleString()} km`],
    ['Workouts', String(data.sessions.length)],
    ['Longest streak', `${data.longestStreak} days`],
    ['Current streak', `${data.currentStreak} days`],
    ['Weekly goal met', `${data.goalWeeks} weeks`],
  ];

  function describeDay(date: string) {
    const workouts = data.byDay.get(date) ?? [];
    return `${dayjs(date).format('D MMMM YYYY')}: ${workouts.length ? workouts.map(({ sport, distance, minutes }) => `${SPORT_LABEL[sport]} ${distance} km in ${minutes} min`).join(', ') : 'no workouts'}`;
  }

  return (
    <div className={classes.layout}>
      <section className={classes.overview} aria-label="Year overview">
        <dl className={classes.stats}>
          {stats.map(([label, value]) => (
            <div key={label}>
              <Text component="dt" size="sm">
                {label}
              </Text>
              <Text component="dd" size="lg" fw={600} c="var(--mantine-color-bright)">
                {value}
              </Text>
            </div>
          ))}
        </dl>

        <div className={classes.distanceLegend} role="list" aria-label="Distance per day">
          {['Under 10 km', '10–25 km', '25–50 km', '50 km and more'].map((label, index) => (
            <span key={label} role="listitem" className={classes.legendEntry}>
              <i data-level={index + 1} aria-hidden="true" />
              {label}
            </span>
          ))}
        </div>

        <div className={classes.months}>
          {months.map((month) => (
            <section
              key={month}
              className={classes.month}
              aria-label={dayjs(month).format('MMMM YYYY')}
            >
              <Text size="sm" fw={600} className={classes.monthName}>
                {dayjs(month).format('MMMM YYYY')}
              </Text>
              <Month
                month={month}
                static
                hideOutsideDates
                fullWidth
                size="xs"
                weekendDays={[]}
                getDayProps={(date) => {
                  if (date > today) {
                    return { style: { visibility: 'hidden' } };
                  }
                  const distance = data.distances.get(date) ?? 0;
                  return distance
                    ? {
                        'data-level': distanceLevel(distance),
                        title: `${dayjs(date).format('D MMMM')}: ${distance.toFixed(1)} km`,
                      }
                    : {};
                }}
                classNames={{ day: classes.heatDay }}
              />
            </section>
          ))}
        </div>
      </section>

      <section className={classes.details} aria-label="Week details">
        <WeekPicker
          size="xs"
          value={week}
          onChange={(value) => value && setWeek(value)}
          allowDeselect={false}
          defaultDate={today}
          minDate={first}
          maxDate={today}
          maxLevel="month"
          weekendDays={[]}
          ariaLabels={{
            previousMonth: 'Previous month',
            nextMonth: 'Next month',
            previousYear: 'Previous year',
            nextYear: 'Next year',
            previousDecade: 'Previous decade',
            nextDecade: 'Next decade',
          }}
          classNames={{
            day: classes.weekDay,
            monthRow: classes.weekRow,
            weekControl: classes.weekControl,
          }}
          getWeekControlProps={(start) => {
            const count = data.byWeek.get(start) ?? 0;
            const met = count >= 4;
            return {
              disabled: getEndOfWeek(start, firstDayOfWeek) < first || start > today,
              'data-goal-met': met || undefined,
              'aria-label': `${dayjs(start).format('D MMMM')} – ${dayjs(getEndOfWeek(start, firstDayOfWeek)).format('D MMMM YYYY')}: ${count} workouts${met ? ', goal met' : ''}`,
            };
          }}
          getDayAriaLabel={describeDay}
          renderDay={(date) => {
            const sports = new Set((data.byDay.get(date) ?? []).map((session) => session.sport));
            return (
              <span className={classes.dayContent}>
                <span>{dayjs(date).date()}</span>
                <span className={classes.marks} aria-hidden="true">
                  {SPORT_ORDER.filter((sport) => sports.has(sport)).map((sport) => (
                    <i key={sport} data-sport={sport} />
                  ))}
                </span>
              </span>
            );
          }}
        />

        <div className={classes.weekLegend} aria-label="Week calendar legend">
          {SPORT_ORDER.map((sport) => (
            <span key={sport} className={classes.legendEntry}>
              <i data-sport={sport} aria-hidden="true" />
              {SPORT_LABEL[sport]}
            </span>
          ))}
          <span className={classes.legendEntry}>
            <i data-goal-met aria-hidden="true" />
            Goal met
          </span>
        </div>

        <div className={classes.selectedWeek}>
          <Text component="h2" size="md" fw={600} className={classes.weekHeading}>
            Week {dayjs(week).isoWeek()} · {weekSpan}
          </Text>
          <Text size="sm">
            {weekCount} of 4 workouts ·{' '}
            {weekCount >= 4 ? 'Weekly goal met' : `${4 - weekCount} left to reach the goal`}
          </Text>
        </div>

        <div aria-label="Workouts for selected week" className={classes.sessions}>
          {weekDays.length === 0 ? (
            <Text size="sm">No workouts this week</Text>
          ) : (
            weekDays.map((date) => (
              <section
                key={date}
                className={classes.sessionDay}
                aria-label={dayjs(date).format('dddd, D MMMM')}
              >
                <Text component="h3" size="sm" fw={600} className={classes.dayHeading}>
                  {dayjs(date).format('dddd, D MMMM')}
                </Text>
                {(data.byDay.get(date) ?? []).map((session: Session) => (
                  <div key={session.id} className={classes.session}>
                    <span
                      className={classes.sportBadge}
                      data-sport={session.sport}
                      aria-hidden="true"
                    >
                      <i data-sport={session.sport} />
                    </span>
                    <div>
                      <Text size="sm" fw={500}>
                        {SPORT_LABEL[session.sport]} · {session.distance} km
                      </Text>
                      <Text size="xs">
                        {session.minutes} min · {formatPace(session)}
                      </Text>
                    </div>
                  </div>
                ))}
              </section>
            ))
          )}
        </div>
      </section>
    </div>
  );
}
