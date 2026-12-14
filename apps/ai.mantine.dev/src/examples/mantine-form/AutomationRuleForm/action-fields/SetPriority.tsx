import { Select } from '@mantine/core';
import { PRIORITIES } from '../data';
import type { RuleForm } from '../types';

export function SetPriority({ form, path }: { form: RuleForm; path: string }) {
  return (
    <Select
      label="Priority"
      placeholder="Choose priority"
      data={PRIORITIES}
      {...form.getInputProps(`${path}.priority`)}
    />
  );
}
