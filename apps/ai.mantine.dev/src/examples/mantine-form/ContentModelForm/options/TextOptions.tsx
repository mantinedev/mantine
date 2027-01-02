import { Input, NumberInput, SegmentedControl, Stack, TextInput } from '@mantine/core';
import type { FieldForm } from '../types';

export function TextOptions({ form }: { form: FieldForm }) {
  return (
    <Stack gap="md">
      <Input.Wrapper label="Display" withBlockChildren>
        <SegmentedControl
          data={[
            { label: 'Input', value: 'input' },
            { label: 'Textarea', value: 'textarea' },
          ]}
          {...form.getInputProps('text.display', { withError: false })}
        />
      </Input.Wrapper>
      <NumberInput
        label="Max characters"
        placeholder="No limit"
        min={1}
        max={100000}
        allowNegative={false}
        allowDecimal={false}
        {...form.getInputProps('text.maxLength')}
      />
      <TextInput
        label="Default value"
        placeholder="Default text"
        {...form.getInputProps('text.defaultValue')}
      />
    </Stack>
  );
}
