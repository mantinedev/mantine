'use client';

import { IconDots, IconLogout, IconUser, IconBell } from '@tabler/icons-react';
import { Avatar, Menu, Text, UnstyledButton } from '@mantine/core';
import { notifications } from '@mantine/notifications';
import { CURRENT_USER_ID } from '../../lib/mock-data';
import { useAppState } from '../AppState/AppStateProvider';
import classes from './UserMenu.module.css';

export function UserMenu() {
  const { getSettings, currentShow } = useAppState();
  const user = getSettings(currentShow.id).members.find(
    (member) => member.id === CURRENT_USER_ID
  ) ?? {
    name: 'Maya Okafor',
    email: 'maya@lowtidestories.com',
    avatar: null,
  };

  const notImplemented = (title: string) =>
    notifications.show({ title, message: 'This demo does not include account pages.' });

  return (
    <Menu position="top-start" width={240}>
      <Menu.Target>
        <UnstyledButton className={classes.target} aria-label="Account menu">
          <Avatar src={user.avatar} name={user.name} color="initials" size={36} />
          <div className={classes.texts}>
            <Text size="sm" className={classes.name} truncate>
              {user.name}
            </Text>
            <Text size="xs" truncate>
              {user.email}
            </Text>
          </div>
          <IconDots size={16} className={classes.icon} />
        </UnstyledButton>
      </Menu.Target>
      <Menu.Dropdown>
        <Menu.Item leftSection={<IconUser size={16} />} onClick={() => notImplemented('Profile')}>
          Profile
        </Menu.Item>
        <Menu.Item
          leftSection={<IconBell size={16} />}
          onClick={() => notImplemented('Notifications')}
        >
          Notifications
        </Menu.Item>
        <Menu.Divider />
        <Menu.Item
          leftSection={<IconLogout size={16} />}
          onClick={() => notImplemented('Sign out')}
        >
          Sign out
        </Menu.Item>
      </Menu.Dropdown>
    </Menu>
  );
}
