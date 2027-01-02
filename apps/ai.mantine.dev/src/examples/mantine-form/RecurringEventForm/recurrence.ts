import dayjs from 'dayjs';
import timezone from 'dayjs/plugin/timezone';
import utc from 'dayjs/plugin/utc';
import type { EventValues, Occurrence, Repeat } from './types';

dayjs.extend(utc);
dayjs.extend(timezone);

export const WEEKDAYS = [
  { value: 'MO', label: 'Mon', day: 1 },
  { value: 'TU', label: 'Tue', day: 2 },
  { value: 'WE', label: 'Wed', day: 3 },
  { value: 'TH', label: 'Thu', day: 4 },
  { value: 'FR', label: 'Fri', day: 5 },
  { value: 'SA', label: 'Sat', day: 6 },
  { value: 'SU', label: 'Sun', day: 0 },
];

export const TIMEZONES = [
  { value: 'UTC', label: 'UTC' },
  { value: 'America/Los_Angeles', label: 'Los Angeles' },
  { value: 'America/Denver', label: 'Denver' },
  { value: 'America/Chicago', label: 'Chicago' },
  { value: 'America/New_York', label: 'New York' },
  { value: 'America/Sao_Paulo', label: 'São Paulo' },
  { value: 'Europe/London', label: 'London' },
  { value: 'Europe/Berlin', label: 'Berlin' },
  { value: 'Europe/Paris', label: 'Paris' },
  { value: 'Asia/Dubai', label: 'Dubai' },
  { value: 'Asia/Tokyo', label: 'Tokyo' },
  { value: 'Australia/Sydney', label: 'Sydney' },
];

export function localDate(value: string | null) {
  return value?.slice(0, 10) ?? '';
}

export function isValidDate(value: string | null) {
  return Boolean(
    value &&
    dayjs.utc(value).isValid() &&
    dayjs.utc(value).format('YYYY-MM-DD') === value.slice(0, 10)
  );
}

export function isValidLocalMoment(value: string | null, zone: string | null) {
  return Boolean(value && zone && dayjs.tz(value, zone).format('YYYY-MM-DD HH:mm:ss') === value);
}

export function weekdayOf(value: string) {
  return WEEKDAYS.find((weekday) => weekday.day === dayjs.utc(value).day())!.value;
}

export function monthlyDescription(start: string) {
  const date = dayjs.utc(start);
  const index = Math.floor((date.date() - 1) / 7) + 1;
  const ordinals = ['first', 'second', 'third', 'fourth', 'fifth'];
  return `On the ${ordinals[index - 1]} ${date.format('dddd')}`;
}

function candidateDates(values: EventValues, max: number, stopAt?: string): string[] {
  if (!isValidDate(values.start)) {
    return [];
  }
  const interval = Number(values.interval);
  if (
    values.repeat !== 'none' &&
    (values.interval === '' || !Number.isInteger(interval) || interval < 1 || interval > 99)
  ) {
    return [];
  }
  if (values.repeat === 'weekly' && values.weekdays.length === 0) {
    return [];
  }

  const start = dayjs.utc(localDate(values.start));
  const result: string[] = [];
  const weekdayNumbers = values.weekdays.map(
    (code) => WEEKDAYS.find((day) => day.value === code)?.day
  );

  for (let index = 0; index < 10000 && result.length < max; index += 1) {
    const candidates: string[] = [];
    if (values.repeat === 'none') {
      if (index > 0) {
        break;
      }
      candidates.push(start.format('YYYY-MM-DD'));
    } else if (values.repeat === 'daily') {
      candidates.push(start.add(index * interval, 'day').format('YYYY-MM-DD'));
    } else if (values.repeat === 'weekly') {
      const monday = start.subtract((start.day() + 6) % 7, 'day').add(index * interval, 'week');
      weekdayNumbers.forEach((day) => {
        if (day !== undefined) {
          candidates.push(monday.add((day + 6) % 7, 'day').format('YYYY-MM-DD'));
        }
      });
    } else if (values.repeat === 'monthly') {
      const month = start.startOf('month').add(index * interval, 'month');
      if (values.monthlyBy === 'date') {
        if (start.date() <= month.daysInMonth()) {
          candidates.push(month.date(start.date()).format('YYYY-MM-DD'));
        }
      } else {
        const offset = (start.day() - month.day() + 7) % 7;
        const nth = Math.floor((start.date() - 1) / 7);
        const date = month.add(offset + nth * 7, 'day');
        if (date.month() === month.month()) {
          candidates.push(date.format('YYYY-MM-DD'));
        }
      }
    } else {
      const year = start.startOf('year').add(index * interval, 'year');
      const month = year.month(start.month());
      if (month.month() === start.month() && start.date() <= month.daysInMonth()) {
        candidates.push(month.date(start.date()).format('YYYY-MM-DD'));
      }
    }

    for (const date of candidates.sort()) {
      if (date < start.format('YYYY-MM-DD')) {
        continue;
      }
      if (
        (values.repeat !== 'none' && values.ends === 'on' && values.until && date > values.until) ||
        (stopAt && date > stopAt)
      ) {
        return result;
      }
      result.push(date);
      if (result.length >= max) {
        break;
      }
    }
  }

  return result;
}

function toOccurrence(values: EventValues, date: string): Occurrence {
  const startWall = values.allDay ? `${date} 00:00:00` : `${date} ${values.start!.slice(11)}`;
  const endWall = values.allDay
    ? dayjs
        .utc(date)
        .add(dayjs.utc(values.end!).diff(dayjs.utc(values.start!), 'day') + 1, 'day')
        .format('YYYY-MM-DD 00:00:00')
    : dayjs
        .utc(startWall)
        .add(dayjs.utc(values.end!).diff(dayjs.utc(values.start!)), 'millisecond')
        .format('YYYY-MM-DD HH:mm:ss');
  const startInstant = dayjs.tz(startWall, values.timezone!);
  const endInstant = dayjs.tz(endWall, values.timezone!);
  const wallDuration = dayjs.utc(endWall).diff(dayjs.utc(startWall));
  return {
    date,
    start: startInstant.toISOString(),
    end:
      endInstant.valueOf() > startInstant.valueOf()
        ? endInstant.toISOString()
        : new Date(startInstant.valueOf() + wallDuration).toISOString(),
  };
}

function candidateLimit(values: EventValues, max: number, fromDate?: string) {
  const exceptions = values.repeat === 'none' ? 0 : values.exceptions.length;
  if (values.repeat === 'none') {
    return 1;
  }
  if (values.ends === 'after') {
    return Number(values.count) + exceptions;
  }
  if (!fromDate || fromDate <= localDate(values.start)) {
    return max * 5 + exceptions;
  }

  const start = dayjs.utc(localDate(values.start));
  const end = dayjs.utc(fromDate);
  const interval = Number(values.interval) || 1;
  const periods =
    values.repeat === 'daily'
      ? Math.ceil(end.diff(start, 'day') / interval)
      : values.repeat === 'weekly'
        ? Math.ceil(end.diff(start, 'week', true) / interval) * values.weekdays.length
        : values.repeat === 'monthly'
          ? Math.ceil(end.diff(start, 'month', true) / interval)
          : Math.ceil(end.diff(start, 'year', true) / interval);
  return Math.min(10000, periods + max * 5 + exceptions + 10);
}

export function getOccurrences(values: EventValues, max = 5, fromDate?: string): Occurrence[] {
  if (!isValidDate(values.start) || !isValidDate(values.end) || !values.timezone) {
    return [];
  }
  if (values.allDay ? values.end! < values.start! : values.end! <= values.start!) {
    return [];
  }
  const count =
    values.repeat !== 'none' && values.ends === 'after' ? Number(values.count) || 0 : Infinity;
  if (count < 1) {
    return [];
  }
  const exceptions = values.repeat === 'none' ? [] : values.exceptions;
  const dates = candidateDates(values, candidateLimit(values, max, fromDate));
  return dates
    .filter((date) => !exceptions.includes(date))
    .slice(0, count)
    .filter((date) => !fromDate || date >= fromDate)
    .slice(0, max)
    .map((date) => toOccurrence(values, date));
}

export function getUpcomingOccurrences(values: EventValues, max = 5, now = new Date()) {
  if (!values.timezone) {
    return [];
  }
  return getOccurrences(values, max, dayjs(now).tz(values.timezone).format('YYYY-MM-DD'));
}

export function isExceptionInSeries(values: EventValues, exception: string) {
  if (!isValidDate(values.start) || exception < localDate(values.start)) {
    return false;
  }
  const max = values.ends === 'after' ? Number(values.count) + values.exceptions.length : 10000;
  return candidateDates(values, max, exception).includes(exception);
}

export function serializeEvent(values: EventValues) {
  const event = toOccurrence(values, localDate(values.start));
  const recurrence: Record<string, unknown> = { repeat: values.repeat };
  if (values.repeat !== 'none') {
    recurrence.interval = Number(values.interval);
    if (values.repeat === 'weekly') {
      recurrence.weekdays = values.weekdays;
    }
    if (values.repeat === 'monthly') {
      recurrence.monthlyBy = values.monthlyBy;
    }
    recurrence.ends = values.ends;
    if (values.ends === 'after') {
      recurrence.count = Number(values.count);
    }
    if (values.ends === 'on') {
      recurrence.until = values.until;
    }
  }
  return {
    title: values.title.trim(),
    description: values.description,
    start: event.start,
    end: event.end,
    allDay: values.allDay,
    timezone: values.timezone,
    location: values.location,
    recurrence,
    exceptions: values.repeat === 'none' ? [] : values.exceptions,
  };
}

export function repeatUnit(repeat: Repeat, interval: number | string) {
  const unit =
    repeat === 'daily'
      ? 'day'
      : repeat === 'weekly'
        ? 'week'
        : repeat === 'monthly'
          ? 'month'
          : 'year';
  return `${unit}${Number(interval) === 1 ? '' : 's'}`;
}
