import { Checkbox, Text } from '@mantine/core';
import type { FieldProps } from './types';

export function BooleanField({ field, form, path }: FieldProps) {
  return (
    <Checkbox
      label={
        field.required ? (
          <>
            {field.label}{' '}
            <Text span c="red" aria-hidden>
              *
            </Text>
          </>
        ) : (
          field.label
        )
      }
      description={field.description}
      {...form.getInputProps(path, { type: 'checkbox' })}
    />
  );
}
