import { Select } from '@mantine/core';
import type { FieldProps } from './types';

export function SelectField({ field, form, path }: FieldProps) {
  return (
    <Select
      label={field.label}
      description={field.description}
      withAsterisk={field.required}
      placeholder={`Select ${field.label.toLowerCase()}`}
      data={field.options.options ?? []}
      {...form.getInputProps(path)}
    />
  );
}
