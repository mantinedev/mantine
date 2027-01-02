import { Paper, Popover } from '@mantine/core';
import { MantineDemo } from '@mantinex/demo';

const code = `
import { Paper, Popover } from '@mantine/core';

function Demo() {
  return (
    <Popover position="top" shadow="md">
      <Popover.ContextMenu longPressDelay={300}>
        <Paper withBorder p="xl" ta="center">
          Touch and hold for 300 ms or right-click
        </Paper>
      </Popover.ContextMenu>
      <Popover.Dropdown>Tap or click outside to close</Popover.Dropdown>
    </Popover>
  );
}
`;

function Demo() {
  return (
    <Popover position="top" shadow="md">
      <Popover.ContextMenu longPressDelay={300}>
        <Paper withBorder p="xl" ta="center">
          Touch and hold for 300 ms or right-click
        </Paper>
      </Popover.ContextMenu>
      <Popover.Dropdown>Tap or click outside to close</Popover.Dropdown>
    </Popover>
  );
}

export const touchDevices: MantineDemo = {
  type: 'code',
  code,
  centered: true,
  component: Demo,
};
