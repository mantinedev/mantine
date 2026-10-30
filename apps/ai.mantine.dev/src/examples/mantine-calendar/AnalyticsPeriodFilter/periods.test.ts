import {
  getComparison,
  getDataBounds,
  getFiscalQuarterLabel,
  getFiscalQuarters,
  getFiscalQuarterStart,
  getFiscalYear,
  getPeriodSelection,
  getRangePresets,
  PeriodFilterValue,
  switchMode,
} from './periods';

const bounds = getDataBounds('2026-10-29');

const baseValue: PeriodFilterValue = {
  mode: 'range',
  range: ['2026-09-29', '2026-10-28'],
  month: null,
  quarter: null,
  compareTo: 'previous-period',
};

describe('getDataBounds', () => {
  it('starts on January 1 two years ago and ends yesterday', () => {
    expect(bounds).toEqual({ first: '2024-01-01', last: '2026-10-28' });
  });
});

describe('fiscal years', () => {
  it('names the fiscal year by the year it ends in', () => {
    expect(getFiscalYear('2026-04-01')).toBe(2027);
    expect(getFiscalYear('2027-03-31')).toBe(2027);
    expect(getFiscalYear('2026-03-31')).toBe(2026);
  });

  it('starts fiscal quarters in April, July, October and January', () => {
    expect(getFiscalQuarterStart('2026-05-15')).toBe('2026-04-01');
    expect(getFiscalQuarterStart('2026-09-30')).toBe('2026-07-01');
    expect(getFiscalQuarterStart('2026-10-29')).toBe('2026-10-01');
    expect(getFiscalQuarterStart('2027-03-01')).toBe('2027-01-01');
  });

  it('labels quarters with the fiscal year and the quarter number', () => {
    expect(getFiscalQuarterLabel('2026-04-01')).toBe('FY2027 Q1');
    expect(getFiscalQuarterLabel('2027-01-01')).toBe('FY2027 Q4');
  });

  it('lists every quarter of the fiscal years that have data', () => {
    const quarters = getFiscalQuarters(bounds);
    expect(quarters[0].label).toBe('FY2024 Q1');
    expect(quarters.at(-1)?.label).toBe('FY2027 Q4');
    expect(quarters).toHaveLength(16);
  });

  it('marks quarters by their data', () => {
    const status = Object.fromEntries(
      getFiscalQuarters(bounds).map((quarter) => [quarter.label, quarter.status])
    );
    expect(status['FY2024 Q3']).toBe('no-data');
    expect(status['FY2024 Q4']).toBe('available');
    expect(status['FY2027 Q2']).toBe('available');
    expect(status['FY2027 Q3']).toBe('incomplete');
    expect(status['FY2027 Q4']).toBe('not-started');
  });

  it('treats a quarter that starts today as not started', () => {
    const status = getFiscalQuarters(getDataBounds('2026-10-01')).find(
      (quarter) => quarter.label === 'FY2027 Q3'
    )?.status;
    expect(status).toBe('not-started');
  });
});

describe('getComparison', () => {
  const period = { start: '2026-10-01', end: '2026-10-28', days: 28 };

  it('returns the same number of days right before the period', () => {
    expect(getComparison(period, 'previous-period')).toEqual({
      start: '2026-09-03',
      end: '2026-09-30',
      days: 28,
    });
  });

  it('returns the same dates one year earlier', () => {
    expect(getComparison(period, 'previous-year')).toEqual({
      start: '2025-10-01',
      end: '2025-10-28',
      days: 28,
    });
  });

  it('returns null without a comparison', () => {
    expect(getComparison(period, 'none')).toBeNull();
  });
});

describe('getPeriodSelection', () => {
  it('counts both ends of a custom range', () => {
    expect(getPeriodSelection(baseValue, bounds)?.period.days).toBe(30);
  });

  it('returns null while a custom range has no end', () => {
    expect(getPeriodSelection({ ...baseValue, range: ['2026-10-01', null] }, bounds)).toBeNull();
  });

  it('ends the current month yesterday and marks it incomplete', () => {
    const selection = getPeriodSelection(
      { ...baseValue, mode: 'month', month: '2026-10-01' },
      bounds
    );
    expect(selection).toMatchObject({
      label: 'October 2026',
      period: { start: '2026-10-01', end: '2026-10-28', days: 28 },
      complete: false,
    });
  });

  it('covers a whole past fiscal quarter', () => {
    const selection = getPeriodSelection(
      { ...baseValue, mode: 'quarter', quarter: '2026-01-01' },
      bounds
    );
    expect(selection).toMatchObject({
      label: 'FY2026 Q4',
      period: { start: '2026-01-01', end: '2026-03-31', days: 90 },
      complete: true,
    });
  });
});

describe('getRangePresets', () => {
  it('ends the rolling presets yesterday', () => {
    const presets = Object.fromEntries(
      getRangePresets(bounds).map((preset) => [preset.label, preset.value])
    );
    expect(presets).toEqual({
      'Last 7 days': ['2026-10-22', '2026-10-28'],
      'Last 30 days': ['2026-09-29', '2026-10-28'],
      'This month': ['2026-10-01', '2026-10-28'],
      'Last month': ['2026-09-01', '2026-09-30'],
      'Year to date': ['2026-01-01', '2026-10-28'],
    });
  });

  it('drops This month and Year to date on the first day of a year', () => {
    const presets = Object.fromEntries(
      getRangePresets(getDataBounds('2027-01-01')).map((preset) => [preset.label, preset.value])
    );
    expect(Object.keys(presets)).toEqual(['Last 7 days', 'Last 30 days', 'Last month']);
    expect(presets['Last month']).toEqual(['2026-12-01', '2026-12-31']);
  });
});

describe('switchMode', () => {
  it('picks the month and the quarter that contain the end of the current period', () => {
    const range = { ...baseValue, range: ['2026-06-01', '2026-06-30'] as [string, string] };
    expect(switchMode(range, 'month', bounds).month).toBe('2026-06-01');
    expect(switchMode(range, 'quarter', bounds).quarter).toBe('2026-04-01');
  });
});
