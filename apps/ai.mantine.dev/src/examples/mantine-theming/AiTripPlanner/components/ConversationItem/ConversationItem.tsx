import {
  IconDots,
  IconPencil,
  IconPin,
  IconPinFilled,
  IconPinnedOff,
  IconTrash,
} from '@tabler/icons-react';
import { ActionIcon, Menu, NavLink, Text } from '@mantine/core';
import { formatSidebarTime } from '../../data/dates';
import type { Conversation } from '../../data/types';
import classes from './ConversationItem.module.css';

interface ConversationItemProps {
  conversation: Conversation;
  active: boolean;
  onSelect: () => void;
  onRename: () => void;
  onTogglePin: () => void;
  onDelete: () => void;
}

export function ConversationItem({
  conversation,
  active,
  onSelect,
  onRename,
  onTogglePin,
  onDelete,
}: ConversationItemProps) {
  return (
    <div className={classes.item}>
      <NavLink
        component="button"
        active={active}
        onClick={onSelect}
        label={conversation.title}
        noWrap
        aria-current={active ? 'page' : undefined}
        leftSection={
          conversation.pinned ? (
            <IconPinFilled size={14} className={classes.pin} aria-label="Pinned" />
          ) : null
        }
        rightSection={
          <Text size="xs" className={classes.time}>
            {formatSidebarTime(conversation.updatedAt)}
          </Text>
        }
        classNames={{ root: classes.link, body: classes.body }}
      />

      <Menu position="bottom-end" width={200}>
        <Menu.Target>
          <ActionIcon
            variant="default"
            size="md"
            className={classes.menuButton}
            aria-label={`Options for ${conversation.title}`}
          >
            <IconDots size={16} />
          </ActionIcon>
        </Menu.Target>
        <Menu.Dropdown>
          <Menu.Item leftSection={<IconPencil size={16} />} onClick={onRename}>
            Rename
          </Menu.Item>
          <Menu.Item
            leftSection={conversation.pinned ? <IconPinnedOff size={16} /> : <IconPin size={16} />}
            onClick={onTogglePin}
          >
            {conversation.pinned ? 'Unpin' : 'Pin'}
          </Menu.Item>
          <Menu.Divider />
          <Menu.Item color="red" leftSection={<IconTrash size={16} />} onClick={onDelete}>
            Delete
          </Menu.Item>
        </Menu.Dropdown>
      </Menu>
    </div>
  );
}
