import { Button, Group, Popover } from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import { MantineDemo } from '@mantinex/demo';

const code = `
import { Button, Group, Popover } from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';

function Preview({ label }: { label: string }) {
  const [opened, { open, set }] = useDisclosure();
  return (
    <Popover opened={opened} onChange={set} withArrow>
      <Popover.Target>
        <Button onMouseEnter={open} onClick={open}>{label}</Button>
      </Popover.Target>
      <Popover.Dropdown>{label} preview</Popover.Dropdown>
    </Popover>
  );
}

function Demo() {
  return (
    <Popover.Group>
      <Group>
        <Preview label="Inbox" />
        <Preview label="Drafts" />
        <Preview label="Sent" />
      </Group>
    </Popover.Group>
  );
}
`;

function Preview({ label }: { label: string }) {
  const [opened, { open, set }] = useDisclosure();
  return (
    <Popover opened={opened} onChange={set} withArrow>
      <Popover.Target>
        <Button onMouseEnter={open} onClick={open}>
          {label}
        </Button>
      </Popover.Target>
      <Popover.Dropdown>{label} preview</Popover.Dropdown>
    </Popover>
  );
}

function Demo() {
  return (
    <Popover.Group>
      <Group>
        <Preview label="Inbox" />
        <Preview label="Drafts" />
        <Preview label="Sent" />
      </Group>
    </Popover.Group>
  );
}

export const group: MantineDemo = {
  type: 'code',
  component: Demo,
  centered: true,
  code,
};
