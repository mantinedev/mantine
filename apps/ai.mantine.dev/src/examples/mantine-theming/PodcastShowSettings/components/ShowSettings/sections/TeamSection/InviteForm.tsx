'use client';

import { Button, Group, Select, Stack, TextInput, useModalCloseGuard } from '@mantine/core';
import { isEmail, useForm } from '@mantine/form';
import { ASSIGNABLE_ROLES } from '../../../../lib/constants';
import { wait } from '../../../../lib/format';
import { createInvitation, type Invitation } from '../../../../lib/mock-data';

interface InviteValues {
  email: string;
  role: Invitation['role'];
}

interface InviteFormProps {
  takenEmails: string[];
  onInvite: (invitation: Invitation) => void;
}

export function InviteForm({ takenEmails, onInvite }: InviteFormProps) {
  const form = useForm<InviteValues>({
    name: 'invite-member',
    initialValues: { email: '', role: 'editor' },
    validate: {
      email: (value) =>
        isEmail('Enter a valid email address')(value) ??
        (takenEmails.includes(value.trim().toLowerCase())
          ? 'This person is already on the team or invited'
          : null),
    },
  });
  const closeModal = useModalCloseGuard(
    () =>
      !form.submitting &&
      (!form.isDirty() ||
        // eslint-disable-next-line no-alert -- the generated example confirms discarding unsaved changes with the native dialog
        window.confirm('Discard this invitation?'))
  );

  const handleSubmit = async (values: InviteValues) => {
    await wait(700);
    onInvite(createInvitation(values.email.trim().toLowerCase(), values.role));
  };

  return (
    <form onSubmit={form.onSubmit(handleSubmit, () => form.focusInput('email'))}>
      <Stack>
        <TextInput
          label="Email"
          placeholder="name@example.com"
          type="email"
          withAsterisk
          data-autofocus
          {...form.getInputProps('email')}
        />
        <Select
          label="Role"
          placeholder="Role"
          data={ASSIGNABLE_ROLES}
          allowDeselect={false}
          description="Editors manage episodes, admins also manage show settings"
          {...form.getInputProps('role')}
        />
      </Stack>
      <Group justify="flex-end" mt="lg">
        <Button variant="default" onClick={closeModal} disabled={form.submitting}>
          Cancel
        </Button>
        <Button type="submit" loading={form.submitting}>
          Send invitation
        </Button>
      </Group>
    </form>
  );
}
