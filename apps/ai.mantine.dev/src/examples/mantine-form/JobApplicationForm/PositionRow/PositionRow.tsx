import { TrashIcon } from '@phosphor-icons/react';
import { ActionIcon, Group, SimpleGrid, Stack, Text, TextInput } from '@mantine/core';
import { YearPickerInput } from '@mantine/dates';
import type { ApplicationForm } from '../types';
import classes from './PositionRow.module.css';

export function PositionRow({
  form,
  index,
  onRemove,
}: {
  form: ApplicationForm;
  index: number;
  onRemove: () => void;
}) {
  return (
    <div className={classes.row}>
      <Group justify="space-between" mb="md" wrap="nowrap">
        <Text size="sm" fw={600} c="var(--mantine-color-bright)">
          Position {index + 1}
        </Text>
        <ActionIcon
          variant="default"
          size="lg"
          aria-label={`Remove position ${index + 1}`}
          onClick={onRemove}
        >
          <TrashIcon size={18} color="var(--mantine-color-red-text)" />
        </ActionIcon>
      </Group>
      <Stack gap="md">
        <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="md">
          <TextInput
            label={`Company ${index + 1}`}
            placeholder="Company name"
            withAsterisk
            {...form.getInputProps(`positions.${index}.company`)}
          />
          <TextInput
            label={`Position title ${index + 1}`}
            placeholder="Role or title"
            withAsterisk
            {...form.getInputProps(`positions.${index}.title`)}
          />
        </SimpleGrid>
        <YearPickerInput
          type="range"
          allowSingleDateInRange
          label={`Years at position ${index + 1}`}
          placeholder="Start year – end year"
          maxDate={new Date()}
          withAsterisk
          {...form.getInputProps(`positions.${index}.years`)}
        />
      </Stack>
    </div>
  );
}
