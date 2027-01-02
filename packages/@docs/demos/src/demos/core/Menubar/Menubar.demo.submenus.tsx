import { Menu, Menubar } from '@mantine/core';
import { MantineDemo } from '@mantinex/demo';

const code = `
import { Menu, Menubar } from '@mantine/core';

function Demo() {
  return (
    <Menubar aria-label="Document menu">
      <Menubar.Menu width={160}>
        <Menubar.Target>File</Menubar.Target>
        <Menubar.Dropdown>
          <Menu.Item>Save</Menu.Item>
          <Menu.Sub>
            <Menu.Sub.Target>
              <Menu.Sub.Item>Export as</Menu.Sub.Item>
            </Menu.Sub.Target>
            <Menu.Sub.Dropdown>
              <Menu.Item>PDF</Menu.Item>
              <Menu.Item>Markdown</Menu.Item>
              <Menu.Item>Plain text</Menu.Item>
            </Menu.Sub.Dropdown>
          </Menu.Sub>
        </Menubar.Dropdown>
      </Menubar.Menu>
    </Menubar>
  );
}
`;

function Demo() {
  return (
    <Menubar aria-label="Document menu">
      <Menubar.Menu width={160}>
        <Menubar.Target>File</Menubar.Target>
        <Menubar.Dropdown>
          <Menu.Item>Save</Menu.Item>
          <Menu.Sub>
            <Menu.Sub.Target>
              <Menu.Sub.Item>Export as</Menu.Sub.Item>
            </Menu.Sub.Target>
            <Menu.Sub.Dropdown>
              <Menu.Item>PDF</Menu.Item>
              <Menu.Item>Markdown</Menu.Item>
              <Menu.Item>Plain text</Menu.Item>
            </Menu.Sub.Dropdown>
          </Menu.Sub>
        </Menubar.Dropdown>
      </Menubar.Menu>
    </Menubar>
  );
}

export const submenus: MantineDemo = {
  type: 'code',
  component: Demo,
  code,
  centered: true,
};
