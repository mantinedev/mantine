import { Select } from '@mantine/core';
import type { FieldForm } from '../types';

export function BooleanOptions({ form }: { form: FieldForm }) {
  return (
    <Select
      label="Default value"
      placeholder="Default value"
      data={[
        { value: 'false', label: 'False' },
        { value: 'true', label: 'True' },
      ]}
      {...form.getInputProps('boolean.defaultValue')}
    />
  );
}
