import { useState } from 'react';
import { Button, Group, Select, Stack, Text, useModalCloseGuard } from '@mantine/core';
import { Find, Layer, LAYERS } from './types';
import { getNextFindNumber } from './utils';

interface MoveFindFormProps {
  find: Find;
  finds: Find[];
  onMove: (layer: Layer) => void;
}

export function MoveFindForm({ find, finds, onMove }: MoveFindFormProps) {
  const [layer, setLayer] = useState<Layer | null>(null);
  const [error, setError] = useState<string | null>(null);
  const closeModal = useModalCloseGuard();
  const options = LAYERS.map((value) => ({
    value,
    label: value === find.layer ? `${value} (current layer)` : value,
    disabled: value === find.layer,
  }));

  const handleSubmit = (event: React.SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!layer) {
      setError('Pick the new layer');
      return;
    }
    onMove(layer);
  };

  return (
    <form onSubmit={handleSubmit}>
      <Stack>
        <Select
          label="New layer"
          placeholder="New layer"
          description={`Trench ${find.trench}, now in ${find.layer}`}
          data={options}
          value={layer}
          onChange={(value) => {
            setLayer(value as Layer | null);
            setError(null);
          }}
          error={error}
          allowDeselect={false}
          withAsterisk
        />
        {layer && (
          <Text size="sm">New find number: {getNextFindNumber(finds, find.trench, layer)}</Text>
        )}
        <Group justify="flex-end">
          <Button variant="default" onClick={closeModal}>
            Cancel
          </Button>
          <Button type="submit">Move find</Button>
        </Group>
      </Stack>
    </form>
  );
}
