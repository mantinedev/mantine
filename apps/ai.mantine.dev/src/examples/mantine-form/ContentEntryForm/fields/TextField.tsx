import { Text, Textarea, TextInput } from '@mantine/core';
import type { FieldProps } from './types';

export function TextField({ field, form, path }: FieldProps) {
  const limit = Number(field.options.maxLength) || undefined;
  const length = String(form.values.values[field.key] ?? '').length;
  const counter = limit ? (
    <Text size="xs">
      {length} / {limit}
    </Text>
  ) : undefined;
  const props = {
    label: field.label,
    description: field.description,
    withAsterisk: field.required,
    placeholder: field.label,
    ...form.getInputProps(path),
  };

  return field.options.display === 'textarea' ? (
    <Textarea {...props} autosize minRows={3} maxRows={8} bottomSection={counter} />
  ) : (
    <TextInput {...props} rightSection={counter} rightSectionWidth={limit ? 72 : undefined} />
  );
}
