/**
 * @jest-environment ./jest.timezone-environment.ts
 * @timezone Africa/Monrovia
 */
import { testUtils } from '../../test-utils';
import { expandRecurringEvents } from './expand-recurring-events';

describe('@mantine/schedule/expand-recurring-events with a sub-minute offset', () => {
  it.each([
    ['19711002T104430Z', 2],
    ['19711002T104429Z', 1],
  ] as const)('includes starts through UNTIL=%s', (until, count) => {
    const event = testUtils.createEvent({
      start: '1971-10-01 10:00:00',
      end: '1971-10-01 10:30:00',
      recurrence: { rrule: `FREQ=DAILY;UNTIL=${until}` },
    });

    const result = expandRecurringEvents({
      events: [event],
      rangeStart: '1971-10-01 00:00:00',
      rangeEnd: '1971-10-04 00:00:00',
    });

    expect(result).toHaveLength(count);
  });
});
