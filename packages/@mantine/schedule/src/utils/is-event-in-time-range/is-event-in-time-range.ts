import dayjs from 'dayjs';
import { ScheduleEventData } from '../../types';
import { getEventEndDay } from '../get-event-end-day/get-event-end-day';
import { isAllDayEvent } from '../is-all-day-event/is-all-day-event';
import { isMultidayEvent } from '../is-multiday-event/is-multiday-event';

interface IsEventInTimeRangeInput {
  event: ScheduleEventData;
  startTime?: string;
  endTime?: string;
}

function toSeconds(time: string) {
  const [hours, minutes, seconds = 0] = time.split(':').map(Number);
  return hours * 3600 + minutes * 60 + seconds;
}

export function isEventInTimeRange({ event, startTime, endTime }: IsEventInTimeRangeInput) {
  if (isMultidayEvent(event) || isAllDayEvent({ event, date: event.start })) {
    return true;
  }

  if (!startTime || !endTime) {
    return true;
  }

  const eventStart = dayjs(event.start);
  const eventEnd = dayjs(event.end);
  const endsAtNextDayStart = eventEnd.isSame(getEventEndDay(event).add(1, 'day'));
  const eventStartSeconds =
    eventStart.hour() * 3600 + eventStart.minute() * 60 + eventStart.second();
  const eventEndSeconds = endsAtNextDayStart
    ? 24 * 3600
    : eventEnd.hour() * 3600 + eventEnd.minute() * 60 + eventEnd.second();

  return eventEndSeconds > toSeconds(startTime) && eventStartSeconds < toSeconds(endTime);
}
