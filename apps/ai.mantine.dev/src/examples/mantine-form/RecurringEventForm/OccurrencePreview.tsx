import { List, Stack, Text, Title } from '@mantine/core';
import { getUpcomingOccurrences } from './recurrence';
import type { EventForm } from './types';

export function OccurrencePreview({ form }: { form: EventForm }) {
  form.useWatchValue('start');
  form.useWatchValue('end');
  form.useWatchValue('allDay');
  form.useWatchValue('timezone');
  form.useWatchValue('repeat');
  form.useWatchValue('interval');
  form.useWatchValue('weekdays');
  form.useWatchValue('monthlyBy');
  form.useWatchValue('ends');
  form.useWatchValue('count');
  form.useWatchValue('until');
  form.useWatchValue('exceptions');
  const values = form.getValues();
  const occurrences = getUpcomingOccurrences(values);

  return (
    <Stack gap="xs" aria-live="polite">
      <Title order={3} size="h4">
        Next occurrences
      </Title>
      {occurrences.length > 0 ? (
        <List size="sm">
          {occurrences.map((occurrence) => (
            <List.Item key={occurrence.date}>
              {new Intl.DateTimeFormat('en', {
                dateStyle: 'medium',
                timeZone: values.timezone!,
              }).format(new Date(occurrence.start))}
              {!values.allDay &&
                `, ${new Intl.DateTimeFormat('en', { timeStyle: 'short', timeZone: values.timezone! }).format(new Date(occurrence.start))}`}
            </List.Item>
          ))}
        </List>
      ) : (
        <Text size="sm">No occurrences</Text>
      )}
    </Stack>
  );
}
