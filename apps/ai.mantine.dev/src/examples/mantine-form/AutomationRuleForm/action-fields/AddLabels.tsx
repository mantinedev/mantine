import { MultiSelect } from '@mantine/core';
import { LABELS } from '../data';
import type { RuleForm } from '../types';

export function AddLabels({ form, path }: { form: RuleForm; path: string }) {
  return (
    <MultiSelect
      label="Labels"
      placeholder="Choose labels"
      data={LABELS}
      {...form.getInputProps(`${path}.labels`)}
    />
  );
}
