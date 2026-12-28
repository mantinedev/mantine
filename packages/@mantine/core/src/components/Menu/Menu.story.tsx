import { MagnifyingGlassIcon, TableIcon } from '@phosphor-icons/react';
import { Button } from '../Button';
import { Text } from '../Text';
import { Menu } from './Menu';

export default { title: 'Menu' };

export function Usage() {
  return (
    <div style={{ padding: 40, display: 'flex', justifyContent: 'center' }}>
      <Menu width={200} shadow="md">
        <Menu.Target>
          <Button>Toggle menu</Button>
        </Menu.Target>

        <Menu.Dropdown>
          <Menu.Label>Label 1</Menu.Label>
          <Menu.Item>Item 1</Menu.Item>
          <Menu.Item closeMenuOnClick={false}>Won&apos;t close on click</Menu.Item>
          <Menu.Item disabled>Disabled</Menu.Item>

          <Menu.Item
            leftSection={<MagnifyingGlassIcon size={14} />}
            rightSection={
              <Text size="xs" opacity={0.6}>
                ⌘K
              </Text>
            }
          >
            Search
          </Menu.Item>

          <Menu.Divider />

          <Menu.Label>Label 2</Menu.Label>
          <Menu.Item color="red" leftSection={<TableIcon size={14} />}>
            Red color
          </Menu.Item>
          <Menu.Item leftSection={<TableIcon size={14} />}>Button item 3</Menu.Item>
        </Menu.Dropdown>
      </Menu>
    </div>
  );
}
