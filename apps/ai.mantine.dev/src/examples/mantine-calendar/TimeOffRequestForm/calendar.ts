import dayjs from 'dayjs';

export const PUBLIC_HOLIDAYS: Record<string, string> = {
  '2026-01-01': "New Year's Day",
  '2026-01-19': 'Martin Luther King Jr. Day',
  '2026-02-16': "Presidents' Day",
  '2026-05-25': 'Memorial Day',
  '2026-06-19': 'Juneteenth',
  '2026-07-03': 'Independence Day (observed)',
  '2026-09-07': 'Labor Day',
  '2026-10-12': 'Columbus Day',
  '2026-11-11': 'Veterans Day',
  '2026-11-26': 'Thanksgiving Day',
  '2026-12-25': 'Christmas Day',
  '2027-01-01': "New Year's Day",
  '2027-01-18': 'Martin Luther King Jr. Day',
  '2027-02-15': "Presidents' Day",
  '2027-05-31': 'Memorial Day',
  '2027-06-18': 'Juneteenth (observed)',
  '2027-07-05': 'Independence Day (observed)',
  '2027-09-06': 'Labor Day',
  '2027-10-11': 'Columbus Day',
  '2027-11-11': 'Veterans Day',
  '2027-11-25': 'Thanksgiving Day',
  '2027-12-24': 'Christmas Day (observed)',
};

const QUARTER_CLOSE_DAYS = 7;

export function isWeekend(date: string) {
  const day = dayjs(date).day();
  return day === 0 || day === 6;
}

export function isWorkingDay(date: string) {
  return !isWeekend(date) && !(date in PUBLIC_HOLIDAYS);
}

export function isQuarterClose(date: string) {
  const day = dayjs(date);
  return day.month() % 3 === 2 && day.date() > day.daysInMonth() - QUARTER_CLOSE_DAYS;
}

export function eachDay(start: string, end: string) {
  const days: string[] = [];
  for (let day = dayjs(start); !day.isAfter(end, 'day'); day = day.add(1, 'day')) {
    days.push(day.format('YYYY-MM-DD'));
  }
  return days;
}

interface WorkingDaysInput {
  start: string;
  end: string;
  halfDayStart?: boolean;
  halfDayEnd?: boolean;
}

// A one-day period has a single half-day option, stored in halfDayStart
export function countWorkingDays({ start, end, halfDayStart, halfDayEnd }: WorkingDaysInput) {
  let total = eachDay(start, end).filter(isWorkingDay).length;
  if (halfDayStart && isWorkingDay(start)) {
    total -= 0.5;
  }
  if (halfDayEnd && end !== start && isWorkingDay(end)) {
    total -= 0.5;
  }
  return total;
}

export function periodsOverlap(a: [string, string], b: [string, string]) {
  return a[0] <= b[1] && b[0] <= a[1];
}

export function formatPeriod(start: string, end: string) {
  const from = dayjs(start);
  const to = dayjs(end);
  if (start === end) {
    return to.format('D MMMM YYYY');
  }
  if (from.year() !== to.year()) {
    return `${from.format('D MMMM YYYY')} – ${to.format('D MMMM YYYY')}`;
  }
  if (from.month() !== to.month()) {
    return `${from.format('D MMMM')} – ${to.format('D MMMM YYYY')}`;
  }
  return `${from.format('D')}–${to.format('D MMMM YYYY')}`;
}

export function formatDays(days: number) {
  return `${days} ${days === 1 ? 'working day' : 'working days'}`;
}
