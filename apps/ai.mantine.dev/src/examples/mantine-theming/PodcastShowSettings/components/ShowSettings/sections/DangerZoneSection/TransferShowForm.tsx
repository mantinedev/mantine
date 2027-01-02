'use client';

import {
  Avatar,
  Button,
  Group,
  Select,
  Stack,
  Text,
  useModalCloseGuard,
  FocusTrap,
} from '@mantine/core';
import { isNotEmpty, useForm } from '@mantine/form';
import { ROLE_LABELS } from '../../../../lib/constants';
import type { Member } from '../../../../lib/mock-data';

interface TransferShowFormProps {
  showTitle: string;
  members: Member[];
  onTransfer: (memberId: string) => void;
}

export function TransferShowForm({ showTitle, members, onTransfer }: TransferShowFormProps) {
  const form = useForm<{ memberId: string | null }>({
    name: 'transfer-show',
    initialValues: { memberId: null },
    validate: { memberId: isNotEmpty('Pick the new owner') },
  });
  const closeModal = useModalCloseGuard(() => !form.submitting);
  const byId = Object.fromEntries(members.map((member) => [member.id, member]));

  return (
    <form
      onSubmit={form.onSubmit(
        (values) => onTransfer(values.memberId!),
        () => form.focusInput('memberId')
      )}
    >
      <FocusTrap.InitialFocus />
      <Stack>
        <Text size="sm">
          The new owner gets full control of {showTitle}, including billing and deleting the show.
          You stay on the team as an admin.
        </Text>
        <Select
          label="New owner"
          placeholder="Pick a team member"
          withAsterisk
          data={members.map((member) => ({ value: member.id, label: member.name }))}
          renderOption={({ option }) => {
            const member = byId[option.value];
            return (
              <Group gap="sm" wrap="nowrap">
                <Avatar src={member.avatar} name={member.name} color="initials" size={24} />
                <Text size="sm">{member.name}</Text>
                <Text size="xs">{ROLE_LABELS[member.role]}</Text>
              </Group>
            );
          }}
          {...form.getInputProps('memberId')}
        />
      </Stack>
      <Group justify="flex-end" mt="lg">
        <Button variant="default" onClick={closeModal}>
          Cancel
        </Button>
        <Button type="submit">Transfer show</Button>
      </Group>
    </form>
  );
}
