import { useEffect, useRef, useState } from 'react';
import {
  IconLayoutSidebarLeftCollapse,
  IconLayoutSidebarLeftExpand,
  IconPlus,
  IconSearch,
} from '@tabler/icons-react';
import {
  ActionIcon,
  Button,
  CloseButton,
  Group,
  ScrollArea,
  Stack,
  Text,
  TextInput,
  Tooltip,
  useModal,
} from '@mantine/core';
import type { Conversation } from '../../data/types';
import { useAtlas } from '../../state/atlas-context';
import { DeleteConfirm, RenameForm } from '../ConversationItem/ConversationDialogs';
import { ConversationItem } from '../ConversationItem/ConversationItem';
import { Logo } from '../Logo/Logo';
import { UserMenu } from '../UserMenu/UserMenu';
import { groupConversations } from './group-conversations';
import classes from './Sidebar.module.css';

interface SidebarProps {
  collapsed: boolean;
  onToggleCollapsed: () => void;
  /** Called after an action that should close the navigation on phones */
  onNavigate: () => void;
}

export function Sidebar({ collapsed, onToggleCollapsed, onNavigate }: SidebarProps) {
  const {
    conversations,
    activeId,
    selectConversation,
    newChat,
    renameConversation,
    togglePin,
    deleteConversation,
  } = useAtlas();
  const [query, setQuery] = useState('');
  const focusSearch = useRef(false);
  const searchRef = useRef<HTMLInputElement>(null);
  const renameModal = useModal({ title: 'Rename conversation', closeOnClickOutside: false });
  const deleteModal = useModal({ title: 'Delete conversation?' });

  useEffect(() => {
    if (!collapsed && focusSearch.current) {
      searchRef.current?.focus();
      focusSearch.current = false;
    }
  }, [collapsed]);

  const search = query.trim().toLowerCase();
  const filtered = search
    ? conversations.filter((item) => item.title.toLowerCase().includes(search))
    : conversations;
  const groups = groupConversations(filtered);

  const handleNewChat = () => {
    newChat();
    onNavigate();
  };

  const openRename = (conversation: Conversation) => {
    renameModal.open({
      children: (
        <RenameForm
          title={conversation.title}
          onSave={(title) => {
            renameConversation(conversation.id, title);
            renameModal.close();
          }}
        />
      ),
    });
  };

  const openDelete = (conversation: Conversation) => {
    deleteModal.open({
      children: (
        <DeleteConfirm
          title={conversation.title}
          onConfirm={() => {
            deleteConversation(conversation.id);
            deleteModal.close();
          }}
        />
      ),
    });
  };

  if (collapsed) {
    return (
      <Stack className={classes.rail} align="center" gap="sm">
        <Logo withName={false} />
        <Tooltip.Group>
          <Stack gap="xs" mt="md" align="center">
            <Tooltip label="Expand sidebar" position="right">
              <ActionIcon
                variant="default"
                size="lg"
                onClick={onToggleCollapsed}
                aria-label="Expand sidebar"
              >
                <IconLayoutSidebarLeftExpand size={18} />
              </ActionIcon>
            </Tooltip>
            <Tooltip label="New chat" position="right">
              <ActionIcon variant="default" size="lg" onClick={handleNewChat} aria-label="New chat">
                <IconPlus size={18} />
              </ActionIcon>
            </Tooltip>
            <Tooltip label="Search conversations" position="right">
              <ActionIcon
                variant="default"
                size="lg"
                aria-label="Search conversations"
                onClick={() => {
                  focusSearch.current = true;
                  onToggleCollapsed();
                }}
              >
                <IconSearch size={18} />
              </ActionIcon>
            </Tooltip>
          </Stack>
        </Tooltip.Group>
        <div className={classes.spacer} />
        <UserMenu collapsed />
      </Stack>
    );
  }

  return (
    <div className={classes.root}>
      <Group className={classes.top} justify="space-between" wrap="nowrap">
        <Logo />
        <Tooltip label="Collapse sidebar">
          <ActionIcon
            variant="default"
            size="lg"
            visibleFrom="sm"
            onClick={onToggleCollapsed}
            aria-label="Collapse sidebar"
          >
            <IconLayoutSidebarLeftCollapse size={18} />
          </ActionIcon>
        </Tooltip>
        <CloseButton hiddenFrom="sm" size="lg" onClick={onNavigate} aria-label="Close navigation" />
      </Group>

      <Stack gap="sm" className={classes.actions}>
        <Button
          variant="default"
          fullWidth
          leftSection={<IconPlus size={18} />}
          onClick={handleNewChat}
        >
          New chat
        </Button>
        <TextInput
          ref={searchRef}
          placeholder="Search conversations"
          aria-label="Search conversations"
          leftSection={<IconSearch size={16} />}
          value={query}
          onChange={(event) => setQuery(event.currentTarget.value)}
          rightSection={
            query ? (
              <CloseButton size="sm" onClick={() => setQuery('')} aria-label="Clear search" />
            ) : null
          }
        />
      </Stack>

      <ScrollArea className={classes.list} scrollbarSize={6}>
        <nav aria-label="Conversations" className={classes.nav}>
          {groups.length === 0 && (
            <Text size="sm" className={classes.empty}>
              No conversations match “{query.trim()}”
            </Text>
          )}
          {groups.map((group) => (
            <section key={group.label} className={classes.group}>
              <Text size="xs" className={classes.groupLabel}>
                {group.label}
              </Text>
              {group.items.map((conversation) => (
                <ConversationItem
                  key={conversation.id}
                  conversation={conversation}
                  active={conversation.id === activeId}
                  onSelect={() => {
                    selectConversation(conversation.id);
                    onNavigate();
                  }}
                  onRename={() => openRename(conversation)}
                  onTogglePin={() => togglePin(conversation.id)}
                  onDelete={() => openDelete(conversation)}
                />
              ))}
            </section>
          ))}
        </nav>
      </ScrollArea>

      <div className={classes.footer}>
        <UserMenu collapsed={false} />
      </div>
    </div>
  );
}
