/**
 * @jest-environment <rootDir>/jest.timezone-environment.ts
 * @timezone Africa/Cairo
 */
import { render, screen } from '@mantine-tests/core';
import { ResourcesWeekView } from './ResourcesWeekView';

it.each([
  ['2026-04-23', 'April 23, 2026', '2026-04-24'],
  ['2026-10-30', 'October 30, 2026', '2026-10-29'],
])('describes the room and time on %s but skips the clock change day', (date, label, change) => {
  render(
    <ResourcesWeekView
      date={date}
      resources={[{ id: 'oak', label: 'Oak room' }]}
      events={[date, change].map((day) => ({
        id: day,
        title: day,
        resourceId: 'oak',
        color: 'blue',
        start: `${day} 09:00:00`,
        end: `${day} 10:00:00`,
      }))}
      withWeekendDays
      startTime="09:00:00"
      endTime="11:00:00"
    />
  );
  expect(screen.getByRole('button', { name: date })).toHaveAttribute(
    'aria-description',
    `Oak room ${label} 09:00 - 10:00`
  );
  expect(screen.getByRole('button', { name: change })).not.toHaveAttribute('aria-description');
});
