import { Textarea } from '@mantine/core';
import type { FieldForm } from '../types';

export function JsonOptions({ form }: { form: FieldForm }) {
  return (
    <Textarea
      label="Default JSON"
      placeholder='{"items": []}'
      autosize
      minRows={3}
      maxRows={8}
      {...form.getInputProps('json.defaultValue')}
    />
  );
}
