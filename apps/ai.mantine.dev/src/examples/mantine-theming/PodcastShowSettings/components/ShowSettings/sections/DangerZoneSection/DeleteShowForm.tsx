'use client';

import { Button, Group, Stack, Text, TextInput, useModalCloseGuard } from '@mantine/core';
import { useForm } from '@mantine/form';
import { wait } from '../../../../lib/format';

interface DeleteShowFormProps {
  showTitle: string;
  onDelete: () => void;
}

export function DeleteShowForm({ showTitle, onDelete }: DeleteShowFormProps) {
  const form = useForm({
    name: 'delete-show',
    initialValues: { confirmation: '' },
    validate: {
      confirmation: (value) =>
        value.trim() === showTitle ? null : `Type “${showTitle}” exactly as shown to confirm`,
    },
  });
  const closeModal = useModalCloseGuard(() => !form.submitting);

  const handleSubmit = async () => {
    await wait(800);
    onDelete();
  };

  return (
    <form onSubmit={form.onSubmit(handleSubmit, () => form.focusInput('confirmation'))}>
      <Stack>
        <Text size="sm">
          {showTitle}, all its episodes, statistics and the RSS feed will be deleted. Listeners
          subscribed in podcast apps stop getting episodes. This cannot be undone.
        </Text>
        <TextInput
          label={`Type “${showTitle}” to confirm`}
          placeholder={showTitle}
          withAsterisk
          data-autofocus
          autoComplete="off"
          {...form.getInputProps('confirmation')}
        />
      </Stack>
      <Group justify="flex-end" mt="lg">
        <Button variant="default" onClick={closeModal} disabled={form.submitting}>
          Cancel
        </Button>
        <Button type="submit" color="red" loading={form.submitting}>
          Delete show
        </Button>
      </Group>
    </form>
  );
}
