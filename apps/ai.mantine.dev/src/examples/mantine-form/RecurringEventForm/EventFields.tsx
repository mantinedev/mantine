import dayjs from 'dayjs';
import { SimpleGrid, Stack, Switch, TextInput, Textarea, Select } from '@mantine/core';
import { MaskedDateInput } from '@mantine/dates';
import { TIMEZONES } from './recurrence';
import type { EventForm } from './types';

interface EventFieldsProps {
  form: EventForm;
  onStartChange: (value: string | null) => void;
  onEndChange: (value: string | null) => void;
  onAllDayChange: (value: boolean) => void;
}

export function EventFields({
  form,
  onStartChange,
  onEndChange,
  onAllDayChange,
}: EventFieldsProps) {
  const allDay = form.useWatchValue('allDay');

  return (
    <Stack gap="md">
      <TextInput
        label="Title"
        placeholder="Team design review"
        withAsterisk
        {...form.getInputProps('title')}
      />
      <SimpleGrid cols={{ base: 1, sm: 2 }}>
        <MaskedDateInput
          label="Start"
          dayPlaceholder="DD"
          monthPlaceholder="MM"
          yearPlaceholder="YYYY"
          hoursInputLabel="Start hours"
          minutesInputLabel="Start minutes"
          withTime={!allDay}
          withAsterisk
          {...form.getInputProps('start')}
          onChange={onStartChange}
        />
        <MaskedDateInput
          label="End"
          dayPlaceholder="DD"
          monthPlaceholder="MM"
          yearPlaceholder="YYYY"
          hoursInputLabel="End hours"
          minutesInputLabel="End minutes"
          withTime={!allDay}
          withAsterisk
          minDate={form.getValues().start ? dayjs(form.getValues().start!).toDate() : undefined}
          {...form.getInputProps('end')}
          onChange={onEndChange}
        />
      </SimpleGrid>
      <Switch
        label="All day"
        {...form.getInputProps('allDay', { type: 'checkbox' })}
        onChange={(event) => onAllDayChange(event.currentTarget.checked)}
      />
      <SimpleGrid cols={{ base: 1, sm: 2 }}>
        <Select
          label="Timezone"
          placeholder="Pick a timezone"
          data={TIMEZONES}
          withAsterisk
          allowDeselect={false}
          {...form.getInputProps('timezone')}
        />
        <TextInput
          label="Location"
          placeholder="Room or meeting link"
          {...form.getInputProps('location')}
        />
      </SimpleGrid>
      <Textarea
        label="Description"
        placeholder="What is this event about?"
        autosize
        minRows={3}
        maxRows={8}
        {...form.getInputProps('description')}
      />
    </Stack>
  );
}
