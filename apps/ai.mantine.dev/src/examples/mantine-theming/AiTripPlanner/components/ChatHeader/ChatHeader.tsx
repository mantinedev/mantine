import { IconLayoutSidebarRight, IconLayoutSidebarRightCollapse } from '@tabler/icons-react';
import { ActionIcon, Burger, Button, Group, Text } from '@mantine/core';
import { useAtlas } from '../../state/atlas-context';
import classes from './ChatHeader.module.css';

interface ChatHeaderProps {
  navOpened: boolean;
  onToggleNav: () => void;
  itineraryOpened: boolean;
  onToggleItinerary: () => void;
}

export function ChatHeader({
  navOpened,
  onToggleNav,
  itineraryOpened,
  onToggleItinerary,
}: ChatHeaderProps) {
  const { activeConversation } = useAtlas();
  const label = itineraryOpened ? 'Hide itinerary' : 'Show itinerary';
  const Icon = itineraryOpened ? IconLayoutSidebarRightCollapse : IconLayoutSidebarRight;

  return (
    <Group className={classes.header} gap="sm" wrap="nowrap">
      <Burger
        opened={navOpened}
        onClick={onToggleNav}
        hiddenFrom="sm"
        size="sm"
        aria-label={navOpened ? 'Close navigation' : 'Open navigation'}
      />

      <Text className={classes.title} truncate>
        {activeConversation?.title ?? 'New chat'}
      </Text>

      <Button
        variant="default"
        visibleFrom="xs"
        leftSection={<Icon size={18} />}
        onClick={onToggleItinerary}
        aria-pressed={itineraryOpened}
        className={classes.toggle}
      >
        Itinerary
      </Button>
      <ActionIcon
        variant="default"
        size="lg"
        hiddenFrom="xs"
        onClick={onToggleItinerary}
        aria-label={label}
        className={classes.toggle}
      >
        <Icon size={18} />
      </ActionIcon>
    </Group>
  );
}
