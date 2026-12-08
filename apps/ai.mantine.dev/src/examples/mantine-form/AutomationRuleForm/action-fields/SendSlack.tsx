import { Select, Stack, Textarea } from '@mantine/core';
import { CHANNELS } from '../data';
import type { RuleForm } from '../types';

export function SendSlack({ form, path }: { form: RuleForm; path: string }) {
  return (
    <Stack gap="sm">
      <Select
        label="Slack channel"
        placeholder="Choose channel"
        data={CHANNELS}
        {...form.getInputProps(`${path}.channel`)}
      />
      <Textarea
        label="Slack message"
        placeholder="Write a message"
        autosize
        minRows={2}
        {...form.getInputProps(`${path}.message`)}
      />
    </Stack>
  );
}
