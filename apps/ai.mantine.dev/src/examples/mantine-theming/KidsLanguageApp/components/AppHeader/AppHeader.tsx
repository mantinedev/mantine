import { IconChevronDown, IconLock, IconMoon, IconSun, IconUser } from '@tabler/icons-react';
import {
  Avatar,
  Group,
  Kbd,
  Menu,
  Text,
  UnstyledButton,
  useComputedColorScheme,
  useMantineColorScheme,
} from '@mantine/core';
import { useHotkeys } from '@mantine/hooks';
import { CHILD, levelOf } from '../../data/profile';
import { useApp } from '../../state/app-state';
import { PipLogo } from '../PipLogo/PipLogo';
import { StreakGems } from '../StreakGems/StreakGems';
import classes from './AppHeader.module.css';

export function AppHeader() {
  const { state, setPage, openParentsArea } = useApp();
  const { toggleColorScheme } = useMantineColorScheme();
  const colorScheme = useComputedColorScheme('light');
  useHotkeys([['mod+J', toggleColorScheme]], []);
  const { level } = levelOf(state.xp);

  return (
    <Group h="100%" px="md" justify="space-between" wrap="nowrap" className={classes.header}>
      <PipLogo />
      <Group gap="sm" wrap="nowrap">
        <StreakGems />
        <Menu position="bottom-end" floatingStrategy="fixed" width={260}>
          <Menu.Target>
            <UnstyledButton className={classes.user} aria-label={`${CHILD.name}'s menu`}>
              <Avatar color={CHILD.avatarColor} size={40} className={classes.avatar}>
                <span className="emoji" aria-hidden>
                  {CHILD.avatar}
                </span>
              </Avatar>
              <IconChevronDown size={16} aria-hidden className={classes.chevron} />
            </UnstyledButton>
          </Menu.Target>
          <Menu.Dropdown>
            <div className={classes.menuUser}>
              <Text className={classes.menuName}>{CHILD.name}</Text>
              <Text size="sm">
                Level {level} · {CHILD.language}{' '}
                <CHILD.LanguageFlag aria-hidden style={{ width: '1em' }} />
              </Text>
            </div>
            <Menu.Divider />
            <Menu.Item leftSection={<IconUser size={20} />} onClick={() => setPage('profile')}>
              My profile
            </Menu.Item>
            <Menu.Item leftSection={<IconLock size={20} />} onClick={openParentsArea}>
              Parents' area
            </Menu.Item>
            <Menu.Item
              leftSection={colorScheme === 'dark' ? <IconSun size={20} /> : <IconMoon size={20} />}
              rightSection={<Kbd size="xs">⌘ J</Kbd>}
              onClick={toggleColorScheme}
            >
              {colorScheme === 'dark' ? 'Light mode' : 'Dark mode'}
            </Menu.Item>
          </Menu.Dropdown>
        </Menu>
      </Group>
    </Group>
  );
}
