/**
 * @jest-environment <rootDir>/jest.timezone-environment.ts
 * @timezone Africa/Cairo
 */
import { render, screen } from '@mantine-tests/core';
import { Schedule } from './Schedule';

it.each([
  ['2026-04-23', '2026-04-24'],
  ['2026-10-30', '2026-10-29'],
])('describes events on %s but skips the adjacent clock change day %s', (date, change) => {
  render(
    <Schedule
      view="week"
      date={date}
      events={[date, change].map((day) => ({
        id: day,
        title: day,
        start: `${day} 09:00:00`,
        end: `${day} 10:00:00`,
        color: 'blue',
      }))}
      weekViewProps={{ startTime: '09:00:00', endTime: '11:00:00', withWeekendDays: true }}
    />
  );
  expect(screen.getByRole('button', { name: date })).toHaveAttribute(
    'aria-description',
    '09:00 - 10:00'
  );
  expect(screen.getByRole('button', { name: change })).not.toHaveAttribute('aria-description');
});
