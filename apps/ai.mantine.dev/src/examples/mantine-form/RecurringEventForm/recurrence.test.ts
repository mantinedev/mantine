import {
  getOccurrences,
  getUpcomingOccurrences,
  isExceptionInSeries,
  serializeEvent,
} from './recurrence';
import type { EventValues } from './types';
import { validateEvent } from './validation';

function values(overrides: Partial<EventValues> = {}): EventValues {
  return {
    title: 'Design review',
    description: '',
    start: '2026-10-27 14:00:00',
    end: '2026-10-27 15:00:00',
    allDay: false,
    timezone: 'Europe/Berlin',
    location: '',
    repeat: 'weekly',
    interval: 1,
    weekdays: ['TU'],
    monthlyBy: 'date',
    ends: 'never',
    count: 10,
    until: null,
    exceptions: [],
    ...overrides,
  };
}

describe('recurrence', () => {
  it('preserves local wall time over a DST change', () => {
    const result = getOccurrences(
      values({ start: '2026-10-20 14:00:00', end: '2026-10-20 15:00:00' }),
      2
    );
    expect(result.map((item) => item.start)).toEqual([
      '2026-10-20T12:00:00.000Z',
      '2026-10-27T13:00:00.000Z',
    ]);
  });

  it('applies weekdays in calendar order', () => {
    expect(getOccurrences(values({ weekdays: ['TH', 'TU'] }), 4).map((item) => item.date)).toEqual([
      '2026-10-27',
      '2026-10-29',
      '2026-11-03',
      '2026-11-05',
    ]);
  });

  it('shows the next five future occurrences after earlier dates have passed', () => {
    const dates = getUpcomingOccurrences(values(), 5, new Date('2026-11-04T12:00:00Z'));
    expect(dates.map((item) => item.date)).toEqual([
      '2026-11-10',
      '2026-11-17',
      '2026-11-24',
      '2026-12-01',
      '2026-12-08',
    ]);
  });

  it('does not count past occurrences against a finite series twice', () => {
    const dates = getUpcomingOccurrences(
      values({ ends: 'after', count: 3 }),
      5,
      new Date('2026-11-04T12:00:00Z')
    );
    expect(dates.map((item) => item.date)).toEqual(['2026-11-10']);
  });

  it('skips monthly dates absent from a shorter month', () => {
    expect(
      getOccurrences(
        values({ repeat: 'monthly', start: '2026-01-31 14:00:00', end: '2026-01-31 15:00:00' }),
        3
      ).map((item) => item.date)
    ).toEqual(['2026-01-31', '2026-03-31', '2026-05-31']);
  });

  it('repeats on the same ordinal weekday of the month', () => {
    expect(
      getOccurrences(values({ repeat: 'monthly', monthlyBy: 'weekday' }), 3).map(
        (item) => item.date
      )
    ).toEqual(['2026-10-27', '2026-11-24', '2026-12-22']);
  });

  it('skips a leap day when yearly recurrence lands on a non-leap year', () => {
    expect(
      getOccurrences(
        values({ repeat: 'yearly', start: '2024-02-29 14:00:00', end: '2024-02-29 15:00:00' }),
        2
      ).map((item) => item.date)
    ).toEqual(['2024-02-29', '2028-02-29']);
  });

  it('skips exceptions without counting them towards the occurrence limit', () => {
    expect(
      getOccurrences(
        values({ repeat: 'daily', ends: 'after', count: 2, exceptions: ['2026-10-28'] })
      )
    ).toMatchObject([{ date: '2026-10-27' }, { date: '2026-10-29' }]);
  });

  it('shows no occurrences when the only date is excepted or after the end date', () => {
    expect(
      getOccurrences(values({ ends: 'on', until: '2026-10-27', exceptions: ['2026-10-27'] }))
    ).toEqual([]);
    expect(getOccurrences(values({ ends: 'on', until: '2026-10-26' }))).toEqual([]);
  });

  it('rejects an exception on a day that is not scheduled', () => {
    expect(isExceptionInSeries(values(), '2026-10-28')).toBe(false);
    expect(validateEvent(values({ exceptions: ['2026-10-28'] })).exceptions).toBeTruthy();
  });

  it('checks exception boundaries against a count limit', () => {
    expect(
      isExceptionInSeries(
        values({ ends: 'after', count: 2, exceptions: ['2026-11-10'] }),
        '2026-11-10'
      )
    ).toBe(true);
    expect(
      isExceptionInSeries(
        values({ ends: 'after', count: 2, exceptions: ['2026-11-17'] }),
        '2026-11-17'
      )
    ).toBe(false);
  });

  it('normalizes all-day end to the next midnight in the chosen timezone', () => {
    const payload = serializeEvent(
      values({ repeat: 'none', allDay: true, start: '2026-10-27', end: '2026-10-27' })
    );
    expect(payload.start).toBe('2026-10-26T23:00:00.000Z');
    expect(payload.end).toBe('2026-10-27T23:00:00.000Z');
    expect(payload.recurrence).toEqual({ repeat: 'none' });
  });

  it('omits hidden conditional fields from JSON', () => {
    const payload = serializeEvent(
      values({ repeat: 'daily', ends: 'never', weekdays: ['MO'], until: '2027-01-01' })
    );
    expect(payload.recurrence).toEqual({ repeat: 'daily', interval: 1, ends: 'never' });
  });

  it('rejects out-of-range recurrence details', () => {
    expect(validateEvent(values({ interval: 100 })).interval).toBeTruthy();
    expect(validateEvent(values({ weekdays: [] })).weekdays).toBeTruthy();
    expect(validateEvent(values({ ends: 'after', count: 501 })).count).toBeTruthy();
    expect(validateEvent(values({ ends: 'on', until: '2026-10-27' })).until).toBeTruthy();
  });

  it('does not generate a preview or exceptions while an interval is out of range', () => {
    const event = values({ repeat: 'daily', interval: 999999999 });
    expect(getOccurrences(event)).toEqual([]);
    expect(isExceptionInSeries(event, '2026-10-28')).toBe(false);
    expect(validateEvent({ ...event, exceptions: ['2026-10-28'] }).interval).toBeTruthy();
  });

  it('produces no weekly dates when the weekday list is empty', () => {
    expect(getOccurrences(values({ weekdays: [] }))).toEqual([]);
    expect(isExceptionInSeries(values({ weekdays: [] }), '2026-11-03')).toBe(false);
  });

  it('ignores hidden end conditions for a one-time event', () => {
    const event = values({ repeat: 'none', ends: 'after', count: '', until: '2026-10-26' });
    expect(getOccurrences(event, 1)).toMatchObject([{ date: '2026-10-27' }]);
    expect(serializeEvent(event).start).toBe('2026-10-27T13:00:00.000Z');
    expect(getOccurrences({ ...event, ends: 'on' }, 1)).toHaveLength(1);
  });

  it('keeps event timestamps even if the recurrence has no occurrences', () => {
    const event = values({ weekdays: ['MO'], ends: 'on', until: '2026-10-28' });
    expect(getOccurrences(event)).toEqual([]);
    expect(serializeEvent(event)).toMatchObject({
      start: '2026-10-27T13:00:00.000Z',
      end: '2026-10-27T14:00:00.000Z',
    });
  });

  it('rejects a start time in a spring-forward gap', () => {
    const event = values({
      timezone: 'America/New_York',
      start: '2026-03-08 02:30:00',
      end: '2026-03-08 03:00:00',
    });
    expect(validateEvent(event).start).toBe('Start time does not exist in this timezone');
  });

  it('keeps positive duration when a later occurrence falls in a DST gap', () => {
    const event = values({
      timezone: 'America/New_York',
      start: '2026-03-01 02:30:00',
      end: '2026-03-01 03:00:00',
      weekdays: ['SU'],
    });
    expect(getOccurrences(event, 2)[1]).toMatchObject({
      date: '2026-03-08',
      start: '2026-03-08T07:30:00.000Z',
      end: '2026-03-08T08:00:00.000Z',
    });
  });
});
