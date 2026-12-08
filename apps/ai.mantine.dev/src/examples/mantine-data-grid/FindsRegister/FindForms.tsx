import { useState } from 'react';
import { Button, Group, NumberInput, Select, Stack, Text, TextInput } from '@mantine/core';
import { useForm } from '@mantine/form';
import { CONDITIONS, LAYERS, MATERIALS, type Find, type Layer } from './field-data';

export interface EditFindFormProps {
  find: Find;
  onSave: (find: Find) => void;
  onCancel: () => void;
}

export function EditFindForm({ find, onSave, onCancel }: EditFindFormProps) {
  const form = useForm<Find>({
    initialValues: find,
    validate: {
      description: (value) => (value.trim() ? null : 'Enter a description'),
      weight: (value) =>
        typeof value === 'number' && value > 0 ? null : 'Enter a weight above zero',
      material: (value) => (MATERIALS.includes(value) ? null : 'Select a material'),
      condition: (value) => (CONDITIONS.includes(value) ? null : 'Select a condition'),
      dateFound: (value) =>
        value >= '2026-06-01' && value <= '2026-07-12'
          ? null
          : 'Choose a date in the excavation season',
      finder: (value) => (value.trim() ? null : 'Enter a finder'),
    },
  });

  return (
    <form onSubmit={form.onSubmit(onSave)}>
      <Stack gap="sm">
        <Text size="sm">
          {find.number} in {find.trench}, {find.layer}
        </Text>
        <TextInput
          label="Description"
          placeholder="Describe the object"
          {...form.getInputProps('description')}
        />
        <Group grow align="start">
          <Select
            label="Material"
            placeholder="Select material"
            data={[...MATERIALS]}
            {...form.getInputProps('material')}
          />
          <Select
            label="Condition"
            placeholder="Select condition"
            data={[...CONDITIONS]}
            {...form.getInputProps('condition')}
          />
        </Group>
        <Group grow align="start">
          <NumberInput
            label="Weight (g)"
            placeholder="Weight in grams"
            min={1}
            {...form.getInputProps('weight')}
          />
          <TextInput
            label="Date found"
            placeholder="YYYY-MM-DD"
            type="date"
            {...form.getInputProps('dateFound')}
          />
        </Group>
        <TextInput label="Finder" placeholder="Finder name" {...form.getInputProps('finder')} />
        <Group justify="flex-end" mt="sm">
          <Button variant="default" onClick={onCancel}>
            Cancel
          </Button>
          <Button type="submit">Save changes</Button>
        </Group>
      </Stack>
    </form>
  );
}

export function MoveFindForm({
  find,
  onMove,
  onCancel,
}: {
  find: Find;
  onMove: (layer: Layer) => void;
  onCancel: () => void;
}) {
  const [layer, setLayer] = useState<Layer>(find.layer);
  return (
    <Stack gap="md">
      <Text size="sm">
        Move {find.number} from {find.layer} to another layer in {find.trench}.
      </Text>
      <Select
        label="Destination layer"
        placeholder="Select layer"
        data={[...LAYERS]}
        value={layer}
        onChange={(value) => value && setLayer(value as Layer)}
      />
      <Group justify="flex-end">
        <Button variant="default" onClick={onCancel}>
          Cancel
        </Button>
        <Button onClick={() => onMove(layer)} disabled={layer === find.layer}>
          Move find
        </Button>
      </Group>
    </Stack>
  );
}

export function DeleteFindForm({
  find,
  onDelete,
  onCancel,
}: {
  find: Find;
  onDelete: () => void;
  onCancel: () => void;
}) {
  return (
    <Stack gap="md">
      <Text size="sm">Delete {find.number}? This cannot be undone.</Text>
      <Group justify="flex-end">
        <Button variant="default" onClick={onCancel}>
          Cancel
        </Button>
        <Button color="red" onClick={onDelete}>
          Delete find
        </Button>
      </Group>
    </Stack>
  );
}
