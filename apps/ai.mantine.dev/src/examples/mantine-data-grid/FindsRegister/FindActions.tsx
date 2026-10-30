import { IconArrowsVertical, IconDots, IconPencil, IconTrash } from '@tabler/icons-react';
import { ActionIcon, Menu } from '@mantine/core';
import { useFindsRegister } from './FindsRegister.context';
import { Find } from './types';

export function FindActions({ find }: { find: Find }) {
  const { controlSize, onEdit, onMove, onDelete } = useFindsRegister();

  return (
    <Menu position="bottom-end">
      <Menu.Target>
        <ActionIcon
          variant="default"
          size={controlSize}
          aria-label={`Actions for find ${find.number}`}
        >
          <IconDots size={14} />
        </ActionIcon>
      </Menu.Target>
      <Menu.Dropdown>
        <Menu.Item leftSection={<IconPencil size={14} />} onClick={() => onEdit(find)}>
          Edit
        </Menu.Item>
        <Menu.Item leftSection={<IconArrowsVertical size={14} />} onClick={() => onMove(find)}>
          Move to layer
        </Menu.Item>
        <Menu.Divider />
        <Menu.Item color="red" leftSection={<IconTrash size={14} />} onClick={() => onDelete(find)}>
          Delete
        </Menu.Item>
      </Menu.Dropdown>
    </Menu>
  );
}
