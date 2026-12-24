import {
  IconBell,
  IconCircleCheck,
  IconCircleX,
  IconShoppingBag,
  type Icon,
} from '@tabler/icons-react';
import {
  ActionIcon,
  Button,
  Group,
  Indicator,
  Popover,
  ScrollArea,
  Text,
  ThemeIcon,
  UnstyledButton,
} from '@mantine/core';
import type { AppNotification, NotificationKind } from '../../data/types';
import { formatTimeAgo } from '../../lib/dates';
import { useOrderUi } from '../../state/OrderUiContext';
import { useRoastery, useRoasteryActions } from '../../state/RoasteryContext';
import classes from './NotificationsButton.module.css';

const KIND_ICON: Record<NotificationKind, { icon: Icon; color: string }> = {
  'new-order': { icon: IconShoppingBag, color: 'var(--mantine-color-blue-text)' },
  'cancelled-order': { icon: IconCircleX, color: 'var(--mantine-color-red-text)' },
  'batch-finished': { icon: IconCircleCheck, color: 'var(--mantine-color-green-text)' },
};

export function NotificationsButton() {
  const { data } = useRoastery();
  const { markNotificationsRead } = useRoasteryActions();
  const { openOrder } = useOrderUi();
  const unread = data.notifications.filter((item) => !item.read).length;

  const handleClick = (item: AppNotification) => {
    markNotificationsRead([item.id]);
    const order = item.orderId ? data.orders.find((entry) => entry.id === item.orderId) : undefined;
    if (order) {
      openOrder(order);
    }
  };

  return (
    <Popover position="bottom-end" width={360} shadow="md" floatingStrategy="fixed">
      <Popover.Target>
        <Indicator label={unread} size={16} disabled={unread === 0} offset={4}>
          <ActionIcon aria-label={unread > 0 ? `Notifications, ${unread} unread` : 'Notifications'}>
            <IconBell size={18} />
          </ActionIcon>
        </Indicator>
      </Popover.Target>
      <Popover.Dropdown p={0} className={classes.dropdown}>
        <Group justify="space-between" className={classes.header}>
          <Text className={classes.title}>Notifications</Text>
          <Button
            variant="default"
            size="compact-xs"
            disabled={unread === 0}
            onClick={() => markNotificationsRead()}
          >
            Mark all as read
          </Button>
        </Group>
        <ScrollArea.Autosize mah={400} scrollbars="y">
          {data.notifications.length === 0 && (
            <Text size="sm" p="md">
              You are all caught up.
            </Text>
          )}
          {data.notifications.map((item) => {
            const kind = KIND_ICON[item.kind];
            return (
              <UnstyledButton
                key={item.id}
                className={classes.item}
                data-unread={!item.read || undefined}
                onClick={() => handleClick(item)}
              >
                <ThemeIcon variant="default" size="lg" aria-hidden>
                  <kind.icon size={18} color={kind.color} />
                </ThemeIcon>
                <div className={classes.body}>
                  <Text size="sm" className={classes.itemTitle}>
                    {item.title}
                  </Text>
                  <Text size="xs">{item.message}</Text>
                  <Text size="xs" className={classes.time}>
                    {formatTimeAgo(item.at)}
                  </Text>
                </div>
                {!item.read && <span className={classes.dot} aria-label="Unread" />}
              </UnstyledButton>
            );
          })}
        </ScrollArea.Autosize>
      </Popover.Dropdown>
    </Popover>
  );
}
