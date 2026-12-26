/**
 * @jest-environment ./jest.timezone-environment.ts
 * @timezone America/New_York
 */
import dayjs from 'dayjs';
import { testUtils } from '../../test-utils';
import { calculateDropTime } from './calculate-drop-time';

describe('@mantine/schedule/calculate-drop-time on daylight saving time days', () => {
  it('runs in a time zone with daylight saving time', () => {
    expect(new Date(2026, 0, 15).getTimezoneOffset()).toBe(300);
    expect(new Date(2026, 6, 15).getTimezoneOffset()).toBe(240);
  });

  it('keeps the length in days of an event moved across a clock change', () => {
    const { start, end } = calculateDropTime({
      draggedEvent: testUtils.createEvent({
        start: '2026-10-26 10:00:00',
        end: '2026-10-28 12:00:00',
      }),
      targetDate: '2026-10-31',
      targetSlotTime: '14:00:00',
    });

    expect(dayjs(start).format('YYYY-MM-DD HH:mm')).toBe('2026-10-31 14:00');
    expect(dayjs(end).format('YYYY-MM-DD HH:mm')).toBe('2026-11-02 16:00');
  });
});
