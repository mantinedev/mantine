import { Group, Stack, Text } from '@mantine/core';
import { countWorkingDays } from './calendar';
import type { TimeOffFormType } from './types';

interface RequestSummaryProps {
  form: TimeOffFormType;
  balance: number;
}

export function RequestSummary({ form, balance }: RequestSummaryProps) {
  const type = form.useWatchValue('type');
  const [start, end] = form.useWatchValue('period');
  const halfDayStart = form.useWatchValue('halfDayStart');
  const halfDayEnd = form.useWatchValue('halfDayEnd');

  const workingDays =
    start && end ? countWorkingDays({ start, end, halfDayStart, halfDayEnd }) : null;
  const usesBalance = type === '' || type === 'vacation';
  const balanceAfter = usesBalance && workingDays !== null ? balance - workingDays : balance;

  return (
    <Stack gap={4}>
      <Group justify="space-between">
        <Text size="sm">Working days</Text>
        <Text size="sm" fw={500} c="var(--mantine-color-bright)">
          {workingDays ?? '–'}
        </Text>
      </Group>
      <Group justify="space-between">
        <Text size="sm">
          {usesBalance ? 'Vacation balance after' : 'Vacation balance, not used by this leave'}
        </Text>
        <Text
          size="sm"
          fw={500}
          c={balanceAfter < 0 ? 'var(--mantine-color-red-text)' : 'var(--mantine-color-bright)'}
        >
          {balanceAfter} {Math.abs(balanceAfter) === 1 ? 'day' : 'days'}
        </Text>
      </Group>
    </Stack>
  );
}
