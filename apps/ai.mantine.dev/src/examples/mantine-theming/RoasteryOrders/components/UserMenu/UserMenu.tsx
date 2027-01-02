import { IconLogout, IconSettings, IconUser } from '@tabler/icons-react';
import { Avatar, Menu, Text, UnstyledButton } from '@mantine/core';
import { CURRENT_USER } from '../../data/catalog';
import classes from './UserMenu.module.css';

export function UserMenu() {
  return (
    <Menu position="bottom-end" floatingStrategy="fixed">
      <Menu.Target>
        <UnstyledButton
          className={classes.target}
          aria-label={`Account menu for ${CURRENT_USER.name}`}
        >
          <Avatar name={CURRENT_USER.name} color="initials" size={32} />
        </UnstyledButton>
      </Menu.Target>
      <Menu.Dropdown>
        <div className={classes.identity}>
          <Text size="sm" className={classes.name}>
            {CURRENT_USER.name}
          </Text>
          <Text size="xs">{CURRENT_USER.email}</Text>
        </div>
        <Menu.Divider />
        <Menu.Item leftSection={<IconUser size={16} />}>Profile</Menu.Item>
        <Menu.Item leftSection={<IconSettings size={16} />}>Account settings</Menu.Item>
        <Menu.Divider />
        <Menu.Item leftSection={<IconLogout size={16} />}>Log out</Menu.Item>
      </Menu.Dropdown>
    </Menu>
  );
}
