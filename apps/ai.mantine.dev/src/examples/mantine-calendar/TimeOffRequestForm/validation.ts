import { isNotEmpty, type FormValidateInput } from '@mantine/form';
import {
  countWorkingDays,
  eachDay,
  formatPeriod,
  isQuarterClose,
  periodsOverlap,
} from './calendar';
import { LEAVE_TYPE_LABELS } from './data';
import type { TimeOffContext, TimeOffValues } from './types';

function validatePeriod(values: TimeOffValues, { today, balance, requests }: TimeOffContext) {
  const [start, end] = values.period;
  if (!start || !end) {
    return 'Pick the first and the last day';
  }

  const workingDays = countWorkingDays({
    start,
    end,
    halfDayStart: values.halfDayStart,
    halfDayEnd: values.halfDayEnd,
  });
  if (workingDays === 0) {
    return 'The period has no working days';
  }

  const overlapping = requests.find(
    (request) =>
      request.status !== 'rejected' && periodsOverlap([start, end], [request.start, request.end])
  );
  if (overlapping) {
    return `Overlaps your ${overlapping.status} ${LEAVE_TYPE_LABELS[overlapping.type].toLowerCase()} request (${formatPeriod(overlapping.start, overlapping.end)})`;
  }

  if (values.type !== 'vacation') {
    return null;
  }

  if (start < today) {
    return 'A vacation cannot start in the past';
  }

  const closeDays = eachDay(start, end).filter(isQuarterClose);
  if (closeDays.length > 0) {
    return `A vacation cannot include Quarter close days (${formatPeriod(closeDays[0], closeDays[closeDays.length - 1])})`;
  }

  if (workingDays > balance) {
    return `This vacation takes ${workingDays} working days, you have ${balance} left`;
  }

  return null;
}

export function createValidation(context: TimeOffContext): FormValidateInput<TimeOffValues> {
  return {
    type: isNotEmpty('Choose the type of leave'),
    period: (_value, values) => validatePeriod(values, context),
    returnToWork: (value, values) => {
      const end = values.period[1];
      return values.type === 'sick' && value && end && value <= end
        ? 'Return to work must be after the last day of leave'
        : null;
    },
  };
}
