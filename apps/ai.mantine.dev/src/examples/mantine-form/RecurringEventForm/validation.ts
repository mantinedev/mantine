import type { FormErrors } from '@mantine/form';
import {
  isExceptionInSeries,
  isValidDate,
  isValidLocalMoment,
  localDate,
  TIMEZONES,
} from './recurrence';
import type { EventValues } from './types';

export const ERROR_LABELS: Record<string, string> = {
  title: 'Title',
  start: 'Start',
  end: 'End',
  timezone: 'Timezone',
  interval: 'Repeat every',
  weekdays: 'Weekdays',
  count: 'Occurrences',
  until: 'Ends on',
  exceptions: 'Exceptions',
};

export function validateEvent(values: EventValues): FormErrors {
  const errors: FormErrors = {};
  if (!values.title.trim()) {
    errors.title = 'Title is required';
  }
  if (!isValidDate(values.start)) {
    errors.start = 'Start is required';
  }
  if (!isValidDate(values.end)) {
    errors.end = 'End is required';
  } else if (
    isValidDate(values.start) &&
    (values.allDay ? values.end! < values.start! : values.end! <= values.start!)
  ) {
    errors.end = 'End must be after start';
  }
  if (!TIMEZONES.some((option) => option.value === values.timezone)) {
    errors.timezone = 'Timezone is required';
  }
  if (
    !values.allDay &&
    !errors.timezone &&
    !errors.start &&
    !isValidLocalMoment(values.start, values.timezone)
  ) {
    errors.start = 'Start time does not exist in this timezone';
  }
  if (
    !values.allDay &&
    !errors.timezone &&
    !errors.end &&
    !isValidLocalMoment(values.end, values.timezone)
  ) {
    errors.end = 'End time does not exist in this timezone';
  }
  if (values.repeat !== 'none') {
    if (
      !Number.isInteger(Number(values.interval)) ||
      Number(values.interval) < 1 ||
      Number(values.interval) > 99 ||
      values.interval === ''
    ) {
      errors.interval = 'Repeat every 1 to 99 times';
    }
    if (values.repeat === 'weekly' && values.weekdays.length === 0) {
      errors.weekdays = 'Select at least one weekday';
    }
    if (
      values.ends === 'after' &&
      (values.count === '' ||
        !Number.isInteger(Number(values.count)) ||
        Number(values.count) < 1 ||
        Number(values.count) > 500)
    ) {
      errors.count = 'Choose 1 to 500 occurrences';
    }
    if (
      values.ends === 'on' &&
      (!isValidDate(values.until) || values.until! <= localDate(values.start))
    ) {
      errors.until = 'End date must be after start';
    }
    if (
      values.exceptions.length !== new Set(values.exceptions).size ||
      values.exceptions.some((exception) => !isExceptionInSeries(values, exception))
    ) {
      errors.exceptions = 'Exceptions must be unique dates in the series';
    }
  }
  return errors;
}
