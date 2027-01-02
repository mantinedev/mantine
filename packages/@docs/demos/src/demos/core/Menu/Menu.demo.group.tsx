import { Button, Group, Menu } from '@mantine/core';
import { MantineDemo } from '@mantinex/demo';

const code = `
import { Button, Group, Menu } from '@mantine/core';

const menus = {
  File: ['New', 'Open'],
  Edit: ['Undo', 'Redo'],
  View: ['Zoom in', 'Zoom out'],
};

function Demo() {
  return (
    <Menu.Group>
      <Group>
        {Object.entries(menus).map(([label, items]) => (
          <Menu key={label} trigger="click-hover" openDelay={400} trapFocus={false}>
            <Menu.Target>
              <Button variant="default">{label}</Button>
            </Menu.Target>
            <Menu.Dropdown>
              {items.map((item) => <Menu.Item key={item}>{item}</Menu.Item>)}
            </Menu.Dropdown>
          </Menu>
        ))}
      </Group>
    </Menu.Group>
  );
}
`;

const menus = {
  File: ['New', 'Open'],
  Edit: ['Undo', 'Redo'],
  View: ['Zoom in', 'Zoom out'],
};

function Demo() {
  return (
    <Menu.Group>
      <Group>
        {Object.entries(menus).map(([label, items]) => (
          <Menu key={label} trigger="click-hover" openDelay={400} trapFocus={false}>
            <Menu.Target>
              <Button variant="default">{label}</Button>
            </Menu.Target>
            <Menu.Dropdown>
              {items.map((item) => (
                <Menu.Item key={item}>{item}</Menu.Item>
              ))}
            </Menu.Dropdown>
          </Menu>
        ))}
      </Group>
    </Menu.Group>
  );
}

export const group: MantineDemo = { type: 'code', code, component: Demo, centered: true };
