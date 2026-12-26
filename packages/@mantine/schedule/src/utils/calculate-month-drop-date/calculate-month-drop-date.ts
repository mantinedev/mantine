import dayjs from 'dayjs';
import { DateStringValue, ScheduleEventData } from '../../types';
import { getDroppedEventEnd } from '../get-dropped-event-end/get-dropped-event-end';

export interface CalculateMonthDropDateInput {
  /** The event being dragged */
  draggedEvent: ScheduleEventData;

  /** The target day where the event is being dropped */
  targetDay: DateStringValue;
}

export interface CalculateMonthDropDateResult {
  /** New start date for the event */
  start: Date;

  /** New end date for the event */
  end: Date;
}

export function calculateMonthDropDate({
  draggedEvent,
  targetDay,
}: CalculateMonthDropDateInput): CalculateMonthDropDateResult {
  const originalStartTime = dayjs(draggedEvent.start);
  const targetDayStart = dayjs(targetDay).startOf('day');

  const newStart = targetDayStart
    .hour(originalStartTime.hour())
    .minute(originalStartTime.minute())
    .second(originalStartTime.second())
    .millisecond(originalStartTime.millisecond());

  const newEnd = getDroppedEventEnd(draggedEvent, newStart);

  return {
    start: newStart.toDate(),
    end: newEnd.toDate(),
  };
}
