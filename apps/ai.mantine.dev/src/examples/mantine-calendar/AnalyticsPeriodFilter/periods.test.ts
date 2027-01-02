import {
  bounds,
  comparisonPeriod,
  fiscalYear,
  initialPeriod,
  length,
  monthPeriod,
  presetPeriods,
  quarterPeriod,
  valid,
} from './periods';

describe('period calculations', () => {
  it('starts data on January 1 two years ago and stops at yesterday across a new year', () => {
    expect(bounds('2027-01-01')).toEqual({ first: '2025-01-01', last: '2026-12-31' });
    expect(initialPeriod('2027-01-01')).toEqual({ start: '2026-12-02', end: '2026-12-31' });
  });

  it('accepts a 366-day inclusive range and rejects 367 days or dates outside bounds', () => {
    expect(valid({ start: '2024-01-01', end: '2024-12-31' }, '2024-01-01', '2026-11-03')).toBe(
      true
    );
    expect(valid({ start: '2024-01-01', end: '2025-01-01' }, '2024-01-01', '2026-11-03')).toBe(
      false
    );
    expect(valid({ start: '2023-12-31', end: '2024-01-02' }, '2024-01-01', '2026-11-03')).toBe(
      false
    );
    expect(valid({ start: '2026-11-04', end: '2026-11-05' }, '2024-01-01', '2026-11-03')).toBe(
      false
    );
  });

  it('ends an incomplete current month yesterday', () => {
    expect(monthPeriod('2026-11-01', '2026-11-03')).toEqual({
      start: '2026-11-01',
      end: '2026-11-03',
    });
  });

  it('uses April as fiscal Q1 and names March by its ending fiscal year', () => {
    expect(fiscalYear('2026-04-01')).toBe(2027);
    expect(fiscalYear('2027-03-31')).toBe(2027);
    expect(quarterPeriod(2027, 4)).toEqual({ start: '2027-01-01', end: '2027-03-31' });
  });

  it('compares the previous period by length and the prior year by calendar dates', () => {
    const range = { start: '2024-02-28', end: '2024-03-01' };
    expect(length(range)).toBe(3);
    expect(comparisonPeriod(range, 'previous', '2024-01-01')).toEqual({
      start: '2024-02-25',
      end: '2024-02-27',
    });
    expect(comparisonPeriod(range, 'year', '2023-01-01')).toEqual({
      start: '2023-02-28',
      end: '2023-03-01',
    });
    expect(
      comparisonPeriod({ start: '2025-02-28', end: '2025-03-01' }, 'year', '2024-01-01')
    ).toEqual({ start: '2024-02-28', end: '2024-03-01' });
  });

  it('omits presets and comparisons that have no data', () => {
    expect(presetPeriods('2026-01-01').map(({ label }) => label)).toEqual([
      'Last 7 days',
      'Last 30 days',
      'Last month',
    ]);
    expect(
      comparisonPeriod({ start: '2024-01-01', end: '2024-01-07' }, 'previous', '2024-01-01')
    ).toBeNull();
  });

  it('uses the preceding calendar month on the first day of a month', () => {
    expect(presetPeriods('2026-11-01').find(({ label }) => label === 'Last month')?.period).toEqual(
      {
        start: '2026-10-01',
        end: '2026-10-31',
      }
    );
  });
});
