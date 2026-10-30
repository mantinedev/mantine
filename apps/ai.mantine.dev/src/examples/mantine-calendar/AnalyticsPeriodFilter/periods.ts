import dayjs from 'dayjs';

export const MAX_RANGE_DAYS = 366;
const FISCAL_YEAR_START_MONTH = 3; // April, zero-based

export type PeriodMode = 'range' | 'month' | 'quarter';
export type CompareTo = 'previous-period' | 'previous-year' | 'none';
export type DateRange = [string | null, string | null];

export interface PeriodFilterValue {
  mode: PeriodMode;
  range: DateRange;
  /** First day of the picked month */
  month: string | null;
  /** First day of the picked fiscal quarter */
  quarter: string | null;
  compareTo: CompareTo;
}

export interface DataBounds {
  /** First day with data */
  first: string;
  /** Last day with data (yesterday) */
  last: string;
}

export interface Period {
  start: string;
  end: string;
  days: number;
}

export interface PeriodSelection {
  mode: PeriodMode;
  label: string;
  period: Period;
  /** False when the month or quarter is still running and the period stops at the last day with data */
  complete: boolean;
  compareTo: CompareTo;
  comparison: Period | null;
}

export type FiscalQuarterStatus = 'available' | 'incomplete' | 'not-started' | 'no-data';

export interface FiscalQuarter {
  fiscalYear: number;
  value: string;
  label: string;
  months: string;
  start: string;
  end: string;
  status: FiscalQuarterStatus;
}

const toDate = (date: dayjs.Dayjs) => date.format('YYYY-MM-DD');

export function getDataBounds(today: string): DataBounds {
  const day = dayjs(today);
  return {
    first: toDate(day.subtract(2, 'year').startOf('year')),
    last: toDate(day.subtract(1, 'day')),
  };
}

export function getDays(start: string, end: string) {
  return dayjs(end).diff(start, 'day') + 1;
}

const toPeriod = (start: string, end: string): Period => ({
  start,
  end,
  days: getDays(start, end),
});

export function getFiscalYear(date: string) {
  const day = dayjs(date);
  return day.month() >= FISCAL_YEAR_START_MONTH ? day.year() + 1 : day.year();
}

export function getFiscalQuarterStart(date: string) {
  const day = dayjs(date).startOf('month');
  const monthsIntoYear = (day.month() - FISCAL_YEAR_START_MONTH + 12) % 12;
  return toDate(day.subtract(monthsIntoYear % 3, 'month'));
}

export function getFiscalQuarterLabel(quarterStart: string) {
  const monthsIntoYear = (dayjs(quarterStart).month() - FISCAL_YEAR_START_MONTH + 12) % 12;
  return `FY${getFiscalYear(quarterStart)} Q${Math.floor(monthsIntoYear / 3) + 1}`;
}

export function getFiscalQuarters(bounds: DataBounds): FiscalQuarter[] {
  const firstYear = getFiscalYear(bounds.first);
  const lastYear = getFiscalYear(bounds.last);
  const quarters: FiscalQuarter[] = [];

  for (let fiscalYear = firstYear; fiscalYear <= lastYear; fiscalYear += 1) {
    const yearStart = dayjs(`${fiscalYear - 1}-04-01`);
    for (let index = 0; index < 4; index += 1) {
      const start = yearStart.add(index * 3, 'month');
      const end = start.add(2, 'month').endOf('month');
      const value = toDate(start);
      const endDate = toDate(end);
      const status: FiscalQuarterStatus =
        value > bounds.last
          ? 'not-started'
          : endDate < bounds.first
            ? 'no-data'
            : endDate > bounds.last
              ? 'incomplete'
              : 'available';

      quarters.push({
        fiscalYear,
        value,
        label: `FY${fiscalYear} Q${index + 1}`,
        months: `${start.format('MMM')} – ${end.format('MMM YYYY')}`,
        start: value,
        end: endDate,
        status,
      });
    }
  }

  return quarters;
}

/** Clips a month or a quarter to the days that have data */
function clip(start: string, end: string, bounds: DataBounds) {
  return {
    start: start < bounds.first ? bounds.first : start,
    end: end > bounds.last ? bounds.last : end,
    complete: end <= bounds.last,
  };
}

export function getComparison(period: Period, compareTo: CompareTo): Period | null {
  if (compareTo === 'none') {
    return null;
  }

  if (compareTo === 'previous-year') {
    return toPeriod(
      toDate(dayjs(period.start).subtract(1, 'year')),
      toDate(dayjs(period.end).subtract(1, 'year'))
    );
  }

  const end = dayjs(period.start).subtract(1, 'day');
  return toPeriod(toDate(end.subtract(period.days - 1, 'day')), toDate(end));
}

export function formatRange(start: string, end: string) {
  const from = dayjs(start);
  const to = dayjs(end);
  if (start === end) {
    return to.format('MMM D, YYYY');
  }
  return from.year() === to.year()
    ? `${from.format('MMM D')} – ${to.format('MMM D, YYYY')}`
    : `${from.format('MMM D, YYYY')} – ${to.format('MMM D, YYYY')}`;
}

export function getPeriodSelection(
  value: PeriodFilterValue,
  bounds: DataBounds
): PeriodSelection | null {
  let label: string;
  let clipped: { start: string; end: string; complete: boolean };

  if (value.mode === 'range') {
    const [start, end] = value.range;
    if (start === null || end === null) {
      return null;
    }
    label = formatRange(start, end);
    clipped = { start, end, complete: true };
  } else if (value.mode === 'month') {
    if (value.month === null) {
      return null;
    }
    const month = dayjs(value.month);
    label = month.format('MMMM YYYY');
    clipped = clip(toDate(month.startOf('month')), toDate(month.endOf('month')), bounds);
  } else {
    if (value.quarter === null) {
      return null;
    }
    const start = getFiscalQuarterStart(value.quarter);
    label = getFiscalQuarterLabel(start);
    clipped = clip(start, toDate(dayjs(start).add(2, 'month').endOf('month')), bounds);
  }

  const period = toPeriod(clipped.start, clipped.end);
  return {
    mode: value.mode,
    label,
    period,
    complete: clipped.complete,
    compareTo: value.compareTo,
    comparison: getComparison(period, value.compareTo),
  };
}

export function getRangePresets(bounds: DataBounds) {
  const last = dayjs(bounds.last);
  const today = last.add(1, 'day');
  const lastMonth = today.subtract(1, 'month');
  const presets: { label: string; value: [string, string] }[] = [
    { label: 'Last 7 days', value: [toDate(last.subtract(6, 'day')), bounds.last] },
    { label: 'Last 30 days', value: [toDate(last.subtract(29, 'day')), bounds.last] },
    { label: 'This month', value: [toDate(today.startOf('month')), bounds.last] },
    {
      label: 'Last month',
      value: [toDate(lastMonth.startOf('month')), toDate(lastMonth.endOf('month'))],
    },
    { label: 'Year to date', value: [toDate(today.startOf('year')), bounds.last] },
  ];

  // On the first day of a month or a year, "This month" and "Year to date" have no data yet
  return presets.filter(
    (preset) => preset.value[0] >= bounds.first && preset.value[0] <= preset.value[1]
  );
}

export function getDefaultFilterValue(bounds: DataBounds): PeriodFilterValue {
  return {
    mode: 'range',
    range: [toDate(dayjs(bounds.last).subtract(29, 'day')), bounds.last],
    month: null,
    quarter: null,
    compareTo: 'previous-period',
  };
}

/** Switching modes keeps the user near the period they were looking at */
export function switchMode(
  value: PeriodFilterValue,
  mode: PeriodMode,
  bounds: DataBounds
): PeriodFilterValue {
  const anchor = getPeriodSelection(value, bounds)?.period.end ?? bounds.last;
  return {
    ...value,
    mode,
    month: value.month ?? toDate(dayjs(anchor).startOf('month')),
    quarter: value.quarter ?? getFiscalQuarterStart(anchor),
  };
}
