import { Select } from '@mantine/core';
import { STATUSES } from '../data';
import type { RuleForm } from '../types';

export function MoveStatus({ form, path }: { form: RuleForm; path: string }) {
  return (
    <Select
      label="Status"
      placeholder="Choose status"
      data={STATUSES}
      {...form.getInputProps(`${path}.status`)}
    />
  );
}
