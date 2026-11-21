import dayjs, { type Dayjs } from 'dayjs';

export const DATE_FORMAT = 'YYYY-MM-DD';

export const today = () => dayjs().startOf('day');
export const toDateString = (date: Dayjs) => date.format(DATE_FORMAT);
export const isSunday = (date: Dayjs | string) => dayjs(date).day() === 0;

/** Monday of the week that holds `date` */
export const weekStart = (date: Dayjs) => date.subtract((date.day() + 6) % 7, 'day').startOf('day');

/** Nothing ships on Sundays, so on a Sunday the next shipping day is Monday */
export const nextShipDay = (date: Dayjs) => (isSunday(date) ? date.add(1, 'day') : date);

/** The week the team plans: the week of the next shipping day */
export const planningWeekStart = () => weekStart(nextShipDay(today()));

export const isInRange = (date: string, start: Dayjs, days: number) => {
  const value = dayjs(date);
  return !value.isBefore(start, 'day') && value.isBefore(start.add(days, 'day'), 'day');
};

export const formatDate = (date: string) => dayjs(date).format('ddd D MMM');
export const formatDateTime = (date: string) => dayjs(date).format('D MMM, HH:mm');

export const formatRelativeDay = (date: string) => {
  const diff = dayjs(date).startOf('day').diff(today(), 'day');
  if (diff === 0) {
    return 'Today';
  }
  if (diff === 1) {
    return 'Tomorrow';
  }
  if (diff === -1) {
    return 'Yesterday';
  }
  return formatDate(date);
};

export const formatTimeAgo = (date: string) => {
  const minutes = dayjs().diff(dayjs(date), 'minute');
  if (minutes < 1) {
    return 'just now';
  }
  if (minutes < 60) {
    return `${minutes} min ago`;
  }
  const hours = Math.floor(minutes / 60);
  if (hours < 24) {
    return `${hours} h ago`;
  }
  return dayjs(date).format('D MMM');
};
