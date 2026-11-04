import dayjs from 'dayjs';

export type Period = { start: string; end: string };
export type Mode = 'custom' | 'month' | 'quarter';
export type Comparison = 'none' | 'previous' | 'year';

const key = (date: dayjs.Dayjs) => date.format('YYYY-MM-DD');

export function bounds(today: string) {
  return {
    first: `${dayjs(today).year() - 2}-01-01`,
    last: key(dayjs(today).subtract(1, 'day')),
  };
}

export function length(period: Period) {
  return dayjs(period.end).diff(period.start, 'day') + 1;
}

export function valid(period: Period, first: string, last: string) {
  return (
    period.start >= first &&
    period.end <= last &&
    period.start <= period.end &&
    length(period) <= 366
  );
}

export function initialPeriod(today: string): Period {
  const { first, last } = bounds(today);
  return {
    start: key(
      dayjs(last).subtract(29, 'day').isBefore(first)
        ? dayjs(first)
        : dayjs(last).subtract(29, 'day')
    ),
    end: last,
  };
}

export function presetPeriods(today: string) {
  const { first, last } = bounds(today);
  const yesterday = dayjs(last);
  const previousMonth = dayjs(today).subtract(1, 'month');
  const presets = [
    { label: 'Last 7 days', period: { start: key(yesterday.subtract(6, 'day')), end: last } },
    { label: 'Last 30 days', period: { start: key(yesterday.subtract(29, 'day')), end: last } },
    { label: 'This month', period: { start: key(dayjs(today).startOf('month')), end: last } },
    {
      label: 'Last month',
      period: {
        start: key(previousMonth.startOf('month')),
        end: key(previousMonth.endOf('month')),
      },
    },
    { label: 'Year to date', period: { start: `${dayjs(today).year()}-01-01`, end: last } },
  ];
  return presets.filter(({ period }) => valid(period, first, last));
}

export function monthPeriod(month: string, last: string): Period {
  const start = key(dayjs(month).startOf('month'));
  return {
    start,
    end: key(dayjs(month).endOf('month').isAfter(last) ? dayjs(last) : dayjs(month).endOf('month')),
  };
}

export function fiscalYear(date: string) {
  const value = dayjs(date);
  return value.year() + (value.month() >= 3 ? 1 : 0);
}

export function quarterPeriod(year: number, quarter: number): Period {
  const start = dayjs(`${year - 1}-04-01`).add((quarter - 1) * 3, 'month');
  return { start: key(start), end: key(start.add(3, 'month').subtract(1, 'day')) };
}

export function comparisonPeriod(
  period: Period,
  comparison: Comparison,
  first: string
): Period | null {
  if (comparison === 'none') {
    return null;
  }
  const start =
    comparison === 'previous'
      ? dayjs(period.start).subtract(length(period), 'day')
      : dayjs(period.start).subtract(1, 'year');
  const result = {
    start: key(start),
    end: key(
      comparison === 'year'
        ? dayjs(period.end).subtract(1, 'year')
        : start.add(length(period) - 1, 'day')
    ),
  };
  return result.start >= first ? result : null;
}

export function display(period: Period) {
  return `${dayjs(period.start).format('MMM D, YYYY')} – ${dayjs(period.end).format('MMM D, YYYY')}`;
}
