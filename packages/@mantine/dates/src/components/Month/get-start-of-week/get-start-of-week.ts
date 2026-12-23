import dayjs from 'dayjs';
import type { DateStringValue, DayOfWeek } from '../../../types';

export function getStartOfWeek(date: DateStringValue, firstDayOfWeek: DayOfWeek = 1) {
  const value = dayjs(date);
  const offset = (value.day() - firstDayOfWeek + 7) % 7;
  return value.subtract(offset, 'day').format('YYYY-MM-DD');
}
