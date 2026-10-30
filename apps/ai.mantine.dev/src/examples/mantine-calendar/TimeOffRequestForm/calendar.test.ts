import {
  countWorkingDays,
  formatPeriod,
  isQuarterClose,
  isWeekend,
  PUBLIC_HOLIDAYS,
} from './calendar';

describe('calendar', () => {
  it('has public holidays only on working weekdays', () => {
    const onWeekends = Object.keys(PUBLIC_HOLIDAYS).filter(isWeekend);
    expect(onWeekends).toEqual([]);
  });

  it('marks the last seven days of each quarter as quarter close', () => {
    expect(isQuarterClose('2026-03-24')).toBe(false);
    expect(isQuarterClose('2026-03-25')).toBe(true);
    expect(isQuarterClose('2026-06-24')).toBe(true);
    expect(isQuarterClose('2026-09-30')).toBe(true);
    expect(isQuarterClose('2026-10-31')).toBe(false);
    expect(isQuarterClose('2026-12-31')).toBe(true);
  });

  it('counts a half day only when that day is a working day', () => {
    expect(countWorkingDays({ start: '2026-11-07', end: '2026-11-13', halfDayStart: true })).toBe(
      4
    );
    expect(countWorkingDays({ start: '2026-11-09', end: '2026-11-13', halfDayEnd: true })).toBe(
      3.5
    );
  });

  it('ignores the last half day of a one-day period', () => {
    expect(
      countWorkingDays({
        start: '2026-11-09',
        end: '2026-11-09',
        halfDayStart: true,
        halfDayEnd: true,
      })
    ).toBe(0.5);
  });

  it('formats periods across months and years', () => {
    expect(formatPeriod('2026-11-30', '2026-12-02')).toBe('30 November – 2 December 2026');
    expect(formatPeriod('2026-12-30', '2027-01-02')).toBe('30 December 2026 – 2 January 2027');
  });
});
