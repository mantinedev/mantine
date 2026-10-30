import { Checkbox, Stack } from '@mantine/core';
import { PeriodInput } from './PeriodInput/PeriodInput';
import type { TeammateAbsence, TimeOffFormType, TimeOffRequest } from './types';

interface PeriodFieldsProps {
  form: TimeOffFormType;
  today: string;
  absences: TeammateAbsence[];
  requests: TimeOffRequest[];
}

export function PeriodFields({ form, today, absences, requests }: PeriodFieldsProps) {
  const type = form.useWatchValue('type');
  const period = form.useWatchValue('period');
  const singleDay = period[0] !== null && period[0] === period[1];

  return (
    <Stack gap="xs">
      <PeriodInput
        {...form.getInputProps('period')}
        value={period}
        today={today}
        absences={absences}
        requests={requests}
        minDate={type === 'vacation' ? today : undefined}
      />
      <Checkbox
        label={singleDay ? 'Half day' : 'Half day on the first day'}
        {...form.getInputProps('halfDayStart', { type: 'checkbox' })}
      />
      {!singleDay && (
        <Checkbox
          label="Half day on the last day"
          {...form.getInputProps('halfDayEnd', { type: 'checkbox' })}
        />
      )}
    </Stack>
  );
}
