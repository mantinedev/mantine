import dayjs from 'dayjs';
import { useMemo, useState } from 'react';
import { Button, Group, Radio, Stack } from '@mantine/core';
import { MaskedDateInput } from '@mantine/dates';
import { useForm, type FormErrors } from '@mantine/form';
import { notifications } from '@mantine/notifications';
import { countWorkingDays, formatDays } from './calendar';
import {
  getExistingRequests,
  getTeammateAbsences,
  LEAVE_TYPE_LABELS,
  VACATION_BALANCE,
} from './data';
import { PeriodFields } from './PeriodFields';
import { RequestSummary } from './RequestSummary';
import { SubmittedRequest } from './SubmittedRequest';
import type { LeaveType, TimeOffRequest, TimeOffValues } from './types';
import { createValidation } from './validation';

const LEAVE_TYPES: LeaveType[] = ['vacation', 'unpaid', 'sick'];

export function TimeOffRequestForm() {
  const [today] = useState(() => dayjs().format('YYYY-MM-DD'));
  const absences = useMemo(() => getTeammateAbsences(today), [today]);
  const [requests, setRequests] = useState(() => getExistingRequests(today));
  const [balance, setBalance] = useState(VACATION_BALANCE);
  const [submitted, setSubmitted] = useState<TimeOffRequest | null>(null);

  const form = useForm<TimeOffValues>({
    name: 'time-off-request',
    initialValues: {
      type: '',
      period: [null, null],
      halfDayStart: false,
      halfDayEnd: false,
      returnToWork: null,
    },
    validate: createValidation({ today, balance, requests }),
  });

  const type = form.useWatchValue('type');

  const handleSubmit = (values: TimeOffValues) => {
    const [start, end] = values.period as [string, string];
    const leaveType = values.type as LeaveType;
    const halfDayEnd = start !== end && values.halfDayEnd;
    const request: TimeOffRequest = {
      id: `request-${requests.length + 1}`,
      type: leaveType,
      start,
      end,
      halfDayStart: values.halfDayStart,
      halfDayEnd,
      returnToWork: leaveType === 'sick' ? values.returnToWork : null,
      workingDays: countWorkingDays({ start, end, halfDayStart: values.halfDayStart, halfDayEnd }),
      status: 'pending',
    };

    setRequests((current) => [...current, request]);
    if (leaveType === 'vacation') {
      setBalance((current) => current - request.workingDays);
    }
    setSubmitted(request);
    form.reset();
    notifications.show({
      title: 'Request submitted',
      message: `${LEAVE_TYPE_LABELS[leaveType]} · ${formatDays(request.workingDays)}`,
    });
  };

  const handleErrors = (errors: FormErrors) => {
    const node = form.getInputNode(Object.keys(errors)[0]);
    const focusable = node?.matches('input, button') ? node : node?.querySelector('input');
    focusable?.focus();
  };

  return (
    <Stack gap="xl">
      <form onSubmit={form.onSubmit(handleSubmit, handleErrors)} noValidate>
        <Stack gap="lg">
          <Radio.Group label="Type of leave" withAsterisk {...form.getInputProps('type')}>
            <Stack gap="xs" mt="xs">
              {LEAVE_TYPES.map((leaveType) => (
                <Radio key={leaveType} value={leaveType} label={LEAVE_TYPE_LABELS[leaveType]} />
              ))}
            </Stack>
          </Radio.Group>

          <PeriodFields form={form} today={today} absences={absences} requests={requests} />

          {type === 'sick' && (
            <MaskedDateInput
              label="Return to work"
              description="Optional, the first day you expect to be back"
              dayPlaceholder="DD"
              monthPlaceholder="MM"
              yearPlaceholder="YYYY"
              dayInputLabel="Return to work, day"
              monthInputLabel="Return to work, month"
              yearInputLabel="Return to work, year"
              clearable
              {...form.getInputProps('returnToWork')}
            />
          )}

          <RequestSummary form={form} balance={balance} />

          <Group justify="flex-end">
            <Button type="submit">Submit request</Button>
          </Group>
        </Stack>
      </form>

      {submitted && <SubmittedRequest request={submitted} requests={requests} />}
    </Stack>
  );
}
