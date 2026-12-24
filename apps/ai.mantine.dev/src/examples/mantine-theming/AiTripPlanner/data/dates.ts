const DAY = 24 * 60 * 60 * 1000;

export function daysAgo(days: number, hours = 12, minutes = 0) {
  const date = new Date();
  date.setDate(date.getDate() - days);
  date.setHours(hours, minutes, 0, 0);
  return date;
}

export function minutesAgo(minutes: number) {
  return new Date(Date.now() - minutes * 60 * 1000);
}

export function startOfDay(date: Date) {
  const result = new Date(date);
  result.setHours(0, 0, 0, 0);
  return result;
}

export function addDays(date: Date, days: number) {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
}

export function atTime(date: Date, hours: number, minutes: number) {
  const result = new Date(date);
  result.setHours(hours, minutes, 0, 0);
  return result;
}

/**
 * The trip starts on the first Thursday from May 20 of next spring: the coming spring when it
 * has not started yet, otherwise the one after.
 */
export function getTripStart(today = new Date()) {
  const year = today.getMonth() >= 2 ? today.getFullYear() + 1 : today.getFullYear();
  const start = new Date(year, 4, 20);
  while (start.getDay() !== 4) {
    start.setDate(start.getDate() + 1);
  }
  return start;
}

export function diffInDays(a: Date, b: Date) {
  return Math.round((startOfDay(a).getTime() - startOfDay(b).getTime()) / DAY);
}

const timeFormat = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit' });
const dayFormat = new Intl.DateTimeFormat('en-GB', {
  weekday: 'short',
  day: 'numeric',
  month: 'short',
});
const weekdayFormat = new Intl.DateTimeFormat('en-GB', { weekday: 'short' });
const longDayFormat = new Intl.DateTimeFormat('en-GB', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
});
const shortDateFormat = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short' });

export const formatTime = (date: Date) => timeFormat.format(date);
export const formatDay = (date: Date) => dayFormat.format(date);
export const formatLongDay = (date: Date) => longDayFormat.format(date);
export const formatShortDate = (date: Date) => shortDateFormat.format(date);

/** "14:05", "Yesterday 14:05" or "3 Nov, 14:05" */
export function formatMessageTime(date: Date) {
  const diff = diffInDays(new Date(), date);
  if (diff === 0) {
    return formatTime(date);
  }
  if (diff === 1) {
    return `Yesterday ${formatTime(date)}`;
  }
  return `${formatShortDate(date)}, ${formatTime(date)}`;
}

/** Short time for the sidebar: "5 min", "14:05", "Mon", "3 Nov" */
export function formatSidebarTime(date: Date) {
  const minutes = Math.round((Date.now() - date.getTime()) / 60000);
  const diff = diffInDays(new Date(), date);
  if (minutes < 1) {
    return 'now';
  }
  if (minutes < 60) {
    return `${minutes} min`;
  }
  if (diff === 0) {
    return formatTime(date);
  }
  if (diff < 7) {
    return weekdayFormat.format(date);
  }
  return formatShortDate(date);
}

export function formatDuration(from: Date, to: Date) {
  const minutes = Math.round((to.getTime() - from.getTime()) / 60000);
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m ? `${h}h ${m}m` : `${h}h`;
}

const euro = new Intl.NumberFormat('en-GB', {
  style: 'currency',
  currency: 'EUR',
  maximumFractionDigits: 0,
});
export const formatEuro = (value: number) => euro.format(value);
