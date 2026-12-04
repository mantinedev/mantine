import { useState } from 'react';
import { Button, Group, Text, TextInput, useModalCloseGuard } from '@mantine/core';

interface RenameFormProps {
  title: string;
  onSave: (title: string) => void;
}

export function RenameForm({ title, onSave }: RenameFormProps) {
  const [value, setValue] = useState(title);
  const [error, setError] = useState<string | null>(null);
  const close = useModalCloseGuard();

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const next = value.trim();
    if (!next) {
      setError('Enter a name for the conversation');
      return;
    }
    onSave(next);
  };

  return (
    <form onSubmit={handleSubmit} noValidate>
      <TextInput
        label="Name"
        placeholder="Lisbon for two in late May"
        value={value}
        onChange={(event) => {
          setValue(event.currentTarget.value);
          setError(null);
        }}
        error={error}
        maxLength={80}
        required
        data-autofocus
      />
      <Group justify="flex-end" mt="lg">
        <Button variant="default" onClick={close}>
          Cancel
        </Button>
        <Button type="submit">Save name</Button>
      </Group>
    </form>
  );
}

interface DeleteConfirmProps {
  title: string;
  onConfirm: () => void;
}

export function DeleteConfirm({ title, onConfirm }: DeleteConfirmProps) {
  const close = useModalCloseGuard();

  return (
    <>
      <Text>
        “{title}” and its messages will be deleted. The itinerary you built stays in your trips.
      </Text>
      <Group justify="flex-end" mt="lg">
        <Button variant="default" onClick={close} data-autofocus>
          Cancel
        </Button>
        <Button color="red" onClick={onConfirm}>
          Delete conversation
        </Button>
      </Group>
    </>
  );
}
