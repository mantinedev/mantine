import { Textarea } from '@mantine/core';
import type { FieldProps } from './types';

function formatJson(value: string) {
  try {
    return JSON.stringify(JSON.parse(value), null, 2);
  } catch {
    return null;
  }
}

export function JsonField({ field, form, path }: FieldProps) {
  const input = form.getInputProps(path);
  return (
    <Textarea
      label={field.label}
      description={field.description}
      withAsterisk={field.required}
      placeholder='{"key": "value"}'
      minRows={5}
      autosize
      {...input}
      onBlur={(event) => {
        input.onBlur?.(event);
        const value = event.currentTarget.value;
        const formatted = value.trim() ? formatJson(value) : null;
        if (formatted !== null) {
          form.setFieldValue(path, formatted);
        }
      }}
    />
  );
}
