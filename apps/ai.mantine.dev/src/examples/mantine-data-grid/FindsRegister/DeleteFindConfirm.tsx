import { Button, Group, Stack, Text, useModalCloseGuard } from '@mantine/core';
import { Find } from './types';

interface DeleteFindConfirmProps {
  find: Find;
  onConfirm: () => void;
}

export function DeleteFindConfirm({ find, onConfirm }: DeleteFindConfirmProps) {
  const closeModal = useModalCloseGuard();

  return (
    <Stack>
      <Text size="sm">
        Find {find.number} ({find.description.toLowerCase()}) will be removed from the register.
        This cannot be undone.
      </Text>
      <Group justify="flex-end">
        <Button variant="default" onClick={closeModal} data-autofocus>
          Cancel
        </Button>
        <Button color="red" onClick={onConfirm}>
          Delete {find.number}
        </Button>
      </Group>
    </Stack>
  );
}
