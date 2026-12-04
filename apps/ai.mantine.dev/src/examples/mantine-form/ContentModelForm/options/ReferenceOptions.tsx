import { Checkbox, Select, Stack } from '@mantine/core';
import type { FieldForm } from '../types';

export function ReferenceOptions({ form }: { form: FieldForm }) {
  return (
    <Stack gap="md">
      <Select
        label="Target model"
        placeholder="Choose a model"
        withAsterisk
        data={[
          { value: 'author', label: 'Author' },
          { value: 'category', label: 'Category' },
          { value: 'page', label: 'Page' },
          { value: 'product', label: 'Product' },
        ]}
        {...form.getInputProps('reference.targetModel')}
      />
      <Checkbox
        label="Allow multiple"
        {...form.getInputProps('reference.multiple', { type: 'checkbox' })}
      />
    </Stack>
  );
}
