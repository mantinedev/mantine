import { useState } from 'react';
import { Box, Button, Group, Select, Stack, Text, TextInput, useModal } from '@mantine/core';
import { notifications } from '@mantine/notifications';
import { MEMBERS } from './data';
import { Section } from './Section';

function DeleteConfirmation({ name, close }: { name: string; close: () => void }) {
  const [typed, setTyped] = useState('');
  return (
    <Stack>
      <Text size="sm">
        Type <strong>{name}</strong> to confirm deletion. This cannot be undone.
      </Text>
      <TextInput
        label="Organization name"
        placeholder={name}
        data-autofocus
        value={typed}
        onChange={(event) => setTyped(event.currentTarget.value)}
      />
      <Group justify="flex-end">
        <Button variant="default" onClick={close}>
          Cancel
        </Button>
        <Button
          color="red"
          disabled={!name || typed !== name}
          onClick={() => {
            notifications.show({ title: 'Organization deleted', message: `${name} was deleted.` });
            close();
          }}
        >
          Delete organization
        </Button>
      </Group>
    </Stack>
  );
}

function TransferConfirmation({ member, close }: { member: string; close: () => void }) {
  return (
    <Stack>
      <Text size="sm">Transfer ownership to {member}?</Text>
      <Group justify="flex-end">
        <Button variant="default" onClick={close}>
          Cancel
        </Button>
        <Button
          onClick={() => {
            notifications.show({
              title: 'Ownership transferred',
              message: `${member} is now the owner.`,
            });
            close();
          }}
        >
          Transfer ownership
        </Button>
      </Group>
    </Stack>
  );
}

export function DangerSection({ organizationName }: { organizationName: string }) {
  const [member, setMember] = useState<string | null>(null);
  const modal = useModal({ closeOnClickOutside: false });

  return (
    <Section title="Danger zone" description="These actions affect everyone in your organization.">
      <Stack gap="xl">
        <Group justify="space-between" align="flex-end">
          <Box style={{ flex: 1, minWidth: 0 }}>
            <Select
              label="Transfer ownership"
              placeholder="Choose a member"
              value={member}
              onChange={setMember}
              data={MEMBERS.map((name) => ({ value: name, label: name }))}
            />
          </Box>
          <Button
            variant="default"
            disabled={!member}
            onClick={() =>
              modal.open({
                title: 'Transfer ownership',
                children: <TransferConfirmation member={member!} close={modal.close} />,
              })
            }
          >
            Transfer
          </Button>
        </Group>
        <Group justify="space-between">
          <Text size="sm">Permanently delete this organization and its data.</Text>
          <Button
            variant="default"
            c="red"
            onClick={() =>
              modal.open({
                title: 'Delete organization',
                children: <DeleteConfirmation name={organizationName} close={modal.close} />,
              })
            }
          >
            Delete organization
          </Button>
        </Group>
      </Stack>
    </Section>
  );
}
