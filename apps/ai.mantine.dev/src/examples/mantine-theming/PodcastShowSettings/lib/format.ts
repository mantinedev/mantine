import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';

dayjs.extend(relativeTime);

export const formatDate = (date: Date) => dayjs(date).format('MMM D, YYYY');

export const formatRelative = (date: Date, now: number) => dayjs(date).from(dayjs(now));

export const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
