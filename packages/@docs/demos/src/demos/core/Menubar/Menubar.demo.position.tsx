import { Menu, Menubar } from '@mantine/core';
import { MantineDemo } from '@mantinex/demo';

const code = `
import { Menu, Menubar } from '@mantine/core';

function Demo() {
  return (
    <Menubar aria-label="Application menu" position="top-start">
      <Menubar.Menu width={160}>
        <Menubar.Target>File</Menubar.Target>
        <Menubar.Dropdown>
          <Menu.Item>New file</Menu.Item>
          <Menu.Item>Save</Menu.Item>
        </Menubar.Dropdown>
      </Menubar.Menu>
      <Menubar.Menu width={160} position="bottom-end">
        <Menubar.Target>Help</Menubar.Target>
        <Menubar.Dropdown>
          <Menu.Item>Documentation</Menu.Item>
          <Menu.Item>About</Menu.Item>
        </Menubar.Dropdown>
      </Menubar.Menu>
    </Menubar>
  );
}
`;

function Demo() {
  return (
    <Menubar aria-label="Application menu" position="top-start">
      <Menubar.Menu width={160}>
        <Menubar.Target>File</Menubar.Target>
        <Menubar.Dropdown>
          <Menu.Item>New file</Menu.Item>
          <Menu.Item>Save</Menu.Item>
        </Menubar.Dropdown>
      </Menubar.Menu>
      <Menubar.Menu width={160} position="bottom-end">
        <Menubar.Target>Help</Menubar.Target>
        <Menubar.Dropdown>
          <Menu.Item>Documentation</Menu.Item>
          <Menu.Item>About</Menu.Item>
        </Menubar.Dropdown>
      </Menubar.Menu>
    </Menubar>
  );
}

export const position: MantineDemo = {
  type: 'code',
  component: Demo,
  code,
  centered: true,
  minHeight: 220,
};
