import dayjs from 'dayjs';
import { AnyDateValue, DayOfWeek } from '../../types';

interface GetStartOfWeekInput {
  date: AnyDateValue;
  firstDayOfWeek?: DayOfWeek;
}

export function getStartOfWeek({ date, firstDayOfWeek = 1 }: GetStartOfWeekInput) {
  const value = dayjs(date);
  const offset = (value.day() - firstDayOfWeek + 7) % 7;
  return value.subtract(offset, 'day').format('YYYY-MM-DD');
}
