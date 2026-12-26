import dayjs from 'dayjs';
import { ScheduleEventData } from '../../types';

/**
 * Returns end of the event that was moved to `newStart`. Whole days are added as calendar days
 * because a day is 23 or 25 hours long when daylight saving time starts or ends.
 */
export function getDroppedEventEnd(event: ScheduleEventData, newStart: dayjs.Dayjs) {
  const start = dayjs(event.start);
  const end = dayjs(event.end);
  const days = end.diff(start, 'day');

  return newStart.add(days, 'day').add(end.diff(start.add(days, 'day')), 'millisecond');
}
