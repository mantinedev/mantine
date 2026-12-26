/**
 * @jest-environment ./jest.timezone-environment.ts
 * @timezone America/New_York
 */
import dayjs from 'dayjs';
import { testUtils } from '../../test-utils';
import { calculateMonthDropDate } from './calculate-month-drop-date';

const drop = (start: string, end: string, targetDay: string) => {
  const result = calculateMonthDropDate({
    draggedEvent: testUtils.createEvent({ start, end }),
    targetDay,
  });
  return [result.start, result.end].map((date) => dayjs(date).format('YYYY-MM-DD HH:mm'));
};

describe('@mantine/schedule/calculate-month-drop-date on daylight saving time days', () => {
  it('runs in a time zone with daylight saving time', () => {
    expect(new Date(2026, 0, 15).getTimezoneOffset()).toBe(300);
    expect(new Date(2026, 6, 15).getTimezoneOffset()).toBe(240);
  });

  it('keeps the length in days of an event moved across a clock change', () => {
    expect(drop('2026-03-03 00:00:00', '2026-03-05 00:00:00', '2026-03-07')).toEqual([
      '2026-03-07 00:00',
      '2026-03-09 00:00',
    ]);
    expect(drop('2026-10-28 00:00:00', '2026-10-29 00:00:00', '2026-11-01')).toEqual([
      '2026-11-01 00:00',
      '2026-11-02 00:00',
    ]);
    expect(drop('2026-10-31 10:00:00', '2026-11-02 12:30:00', '2026-11-10')).toEqual([
      '2026-11-10 10:00',
      '2026-11-12 12:30',
    ]);
  });

  it('keeps the duration of an event that is shorter than a day', () => {
    expect(drop('2026-10-28 10:00:00', '2026-10-28 11:30:00', '2026-11-01')).toEqual([
      '2026-11-01 10:00',
      '2026-11-01 11:30',
    ]);
  });
});
