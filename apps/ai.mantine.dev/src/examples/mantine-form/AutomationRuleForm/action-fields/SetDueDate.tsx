import { NumberInput } from '@mantine/core';
import type { RuleForm } from '../types';

export function SetDueDate({ form, path }: { form: RuleForm; path: string }) {
  return (
    <NumberInput
      label="Days from now"
      placeholder="Number of days"
      min={1}
      allowDecimal={false}
      {...form.getInputProps(`${path}.days`)}
    />
  );
}
