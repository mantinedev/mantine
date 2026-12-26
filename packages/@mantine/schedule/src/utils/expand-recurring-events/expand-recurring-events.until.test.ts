/**
 * @jest-environment ./jest.timezone-environment.ts
 * @timezone America/New_York
 */
import { testUtils } from '../../test-utils';
import { expandRecurringEvents } from './expand-recurring-events';

describe('@mantine/schedule/expand-recurring-events when the clock goes back', () => {
  it.each([
    ['20261101T053000Z', 2],
    ['20261101T052959Z', 1],
    ['20261101T061500Z', 2],
    ['20261101T013000', 2],
    ['20261101', 1],
  ] as const)('expands daily events through UNTIL=%s', (until, count) => {
    const event = testUtils.createEvent({
      start: '2026-10-31 01:30:00',
      end: '2026-10-31 01:45:00',
      recurrence: { rrule: `FREQ=DAILY;UNTIL=${until}` },
    });

    const result = expandRecurringEvents({
      events: [event],
      rangeStart: '2026-10-31 00:00:00',
      rangeEnd: '2026-11-03 00:00:00',
    });

    expect(result).toHaveLength(count);
  });
});
