/**
 * @jest-environment ./jest.timezone-environment.ts
 * @timezone Europe/Berlin
 */
import { testUtils } from '../../test-utils';
import { expandRecurringEvents } from './expand-recurring-events';

describe('@mantine/schedule/expand-recurring-events with UTC cutoffs in Berlin', () => {
  it('skips a missing start instead of shifting it past the end of the event', () => {
    const event = testUtils.createEvent({
      start: '2026-03-28 02:30:00',
      end: '2026-03-28 03:00:00',
      recurrence: { rrule: 'FREQ=DAILY;UNTIL=20260329T013000Z' },
    });

    const result = expandRecurringEvents({
      events: [event],
      rangeStart: '2026-03-28',
      rangeEnd: '2026-03-30',
    });

    expect(result.map((item) => item.start)).toEqual(['2026-03-28 02:30:00']);
  });

  it('includes the first valid start after the gap only once', () => {
    const event = testUtils.createEvent({
      start: '2026-03-29 01:30:00',
      end: '2026-03-29 01:45:00',
      recurrence: { rrule: 'FREQ=HOURLY;UNTIL=20260329T013000Z' },
    });

    const result = expandRecurringEvents({
      events: [event],
      rangeStart: '2026-03-29',
      rangeEnd: '2026-03-30',
    });

    expect(result.map((item) => item.start)).toEqual([
      '2026-03-29 01:30:00',
      '2026-03-29 03:30:00',
    ]);
  });

  it.each([
    ['20261025T010959Z', []],
    ['20261025T012000Z', ['2026-10-25 02:10:00', '2026-10-25 02:20:00']],
  ] as const)(
    'respects a series starting in the second repeated hour with UNTIL=%s',
    (until, expected) => {
      const event = testUtils.createEvent({
        start: new Date('2026-10-25T01:10:00Z'),
        end: new Date('2026-10-25T01:15:00Z'),
        recurrence: { rrule: `FREQ=MINUTELY;INTERVAL=10;UNTIL=${until}` },
      });

      const result = expandRecurringEvents({
        events: [event],
        rangeStart: '2026-10-24',
        rangeEnd: '2026-10-26',
      });

      expect(result.map((item) => item.start)).toEqual(expected);
    }
  );

  it('recognizes a UTC cutoff directly after a lowercase rule prefix', () => {
    const event = testUtils.createEvent({
      start: '2026-02-16 08:00:00',
      end: '2026-02-16 08:30:00',
      recurrence: { rrule: 'rrule:UNTIL=20260217T070000Z;FREQ=DAILY' },
    });

    const result = expandRecurringEvents({
      events: [event],
      rangeStart: '2026-02-16',
      rangeEnd: '2026-02-19',
    });

    expect(result).toHaveLength(2);
  });
});
