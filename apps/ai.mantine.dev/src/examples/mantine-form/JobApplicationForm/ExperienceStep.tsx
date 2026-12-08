import { Button, Input, NumberInput, Stack, Text, TextInput } from '@mantine/core';
import { randomId } from '@mantine/hooks';
import { PositionRow } from './PositionRow/PositionRow';
import type { ApplicationForm } from './types';
import { emptyPosition } from './validation';

export function ExperienceStep({
  form,
  addRef,
}: {
  form: ApplicationForm;
  addRef: React.Ref<HTMLButtonElement>;
}) {
  const positions = form.useWatchValue('positions');

  return (
    <Stack gap="lg">
      <TextInput
        label="Current title"
        placeholder="e.g. Product designer"
        withAsterisk
        {...form.getInputProps('currentTitle')}
      />
      <NumberInput
        label="Years of experience"
        placeholder="Years of experience"
        min={0}
        max={50}
        clampBehavior="blur"
        allowNegative={false}
        allowDecimal={false}
        withAsterisk
        {...form.getInputProps('yearsOfExperience')}
      />
      <div>
        <Input.Label required>Previous positions</Input.Label>
        <Text size="sm" mt={4} mb="md">
          Add at least one role you’ve held.
        </Text>
        <Stack gap="lg">
          {positions.map((position, index) => (
            <PositionRow
              key={position.id}
              form={form}
              index={index}
              onRemove={() => form.removeListItem('positions', index)}
            />
          ))}
        </Stack>
        {form.errors.positions && <Input.Error mt="xs">{form.errors.positions}</Input.Error>}
        <Button
          ref={addRef}
          variant="default"
          mt="md"
          onClick={() => form.insertListItem('positions', emptyPosition(randomId()))}
        >
          Add position
        </Button>
      </div>
    </Stack>
  );
}
