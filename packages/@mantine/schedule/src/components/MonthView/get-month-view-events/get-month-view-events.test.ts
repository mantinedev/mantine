import { testUtils } from '../../../test-utils';
import { ScheduleEventData } from '../../../types';
import { getMonthViewEvents } from './get-month-view-events';

describe('@mantine/schedule/get-month-view-events', () => {
  it('includes only events that overlap the visible month range', () => {
    const events: ScheduleEventData[] = [
      testUtils.createEvent({ id: 1, start: '2025-10-15 10:00:00', end: '2025-10-15 11:00:00' }),
      testUtils.createEvent({ id: 2, start: '2025-11-15 10:00:00', end: '2025-11-15 11:00:00' }),
      testUtils.createEvent({ id: 3, start: '2025-12-15 10:00:00', end: '2025-12-15 11:00:00' }),
    ];

    const result = getMonthViewEvents({ date: '2025-11-01', events });

    expect(result.groupedByDay['2025-11-15 00:00:00']).toHaveLength(1);
    expect(result.groupedByDay['2025-10-15 00:00:00']).toBeUndefined();
    expect(result.groupedByDay['2025-12-15 00:00:00']).toBeUndefined();
  });

  it('does not report duplicate ids for events outside the visible range', () => {
    const events: ScheduleEventData[] = [
      testUtils.createEvent({ id: 1, start: '2025-10-15 10:00:00', end: '2025-10-15 11:00:00' }),
      testUtils.createEvent({ id: 1, start: '2025-12-15 10:00:00', end: '2025-12-15 11:00:00' }),
    ];

    expect(() => getMonthViewEvents({ date: '2025-11-01', events })).not.toThrow();
  });

  it('includes events that start on the last day of the visible range', () => {
    const events: ScheduleEventData[] = [
      testUtils.createEvent({ id: 1, start: '2025-11-30 10:00:00', end: '2025-11-30 11:00:00' }),
    ];

    const result = getMonthViewEvents({ date: '2025-11-01', events });
    expect(result.groupedByDay['2025-11-30 00:00:00']).toHaveLength(1);
  });
});
