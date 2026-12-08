import { NumberInput, Radio, Stack, Text, Textarea } from '@mantine/core';
import { MaskedDateInput } from '@mantine/dates';
import type { ApplicationForm } from './types';

export function AvailabilityStep({ form }: { form: ApplicationForm }) {
  const notes = form.useWatchValue('notes');

  return (
    <Stack gap="lg">
      <MaskedDateInput
        label="Earliest start date"
        minDate={new Date()}
        withAsterisk
        {...form.getInputProps('startDate')}
      />
      <NumberInput
        label="Expected annual salary"
        placeholder="e.g. 85000"
        min={0}
        thousandSeparator=","
        prefix="$"
        allowNegative={false}
        {...form.getInputProps('salary')}
      />
      <Radio.Group
        label="Preferred work arrangement"
        withAsterisk
        {...form.getInputProps('workMode')}
      >
        <Stack gap="xs" mt="xs">
          <Radio value="remote" label="Remote" />
          <Radio value="hybrid" label="Hybrid" />
          <Radio value="onsite" label="On-site" />
        </Stack>
      </Radio.Group>
      <div>
        <Textarea
          label="Additional notes"
          placeholder="Anything else you’d like us to know?"
          autosize
          minRows={4}
          maxRows={8}
          maxLength={500}
          {...form.getInputProps('notes')}
        />
        <Text size="xs" ta="right" mt={4}>
          {notes.length}/500
        </Text>
      </div>
    </Stack>
  );
}
