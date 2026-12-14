import { IconMoon, IconSearch, IconSun } from '@tabler/icons-react';
import {
  ActionIcon,
  Burger,
  Group,
  Input,
  Kbd,
  useComputedColorScheme,
  useMantineColorScheme,
} from '@mantine/core';
import { spotlight } from '@mantine/spotlight';
import { Logo } from '../Logo/Logo';
import { NotificationsButton } from '../NotificationsButton/NotificationsButton';
import { UserMenu } from '../UserMenu/UserMenu';
import classes from './Header.module.css';

interface HeaderProps {
  navbarOpened: boolean;
  onToggleNavbar: () => void;
}

export function Header({ navbarOpened, onToggleNavbar }: HeaderProps) {
  const { setColorScheme } = useMantineColorScheme();
  const colorScheme = useComputedColorScheme('light');
  const nextScheme = colorScheme === 'dark' ? 'light' : 'dark';

  return (
    <Group h="100%" px={{ base: 'sm', sm: 'md' }} gap="sm" wrap="nowrap">
      <Burger
        opened={navbarOpened}
        onClick={onToggleNavbar}
        hiddenFrom="sm"
        size="sm"
        aria-label={navbarOpened ? 'Close navigation' : 'Open navigation'}
      />
      <div className={classes.logo}>
        <Logo />
      </div>

      <Input
        component="button"
        type="button"
        pointer
        visibleFrom="sm"
        className={classes.search}
        leftSection={<IconSearch size={16} />}
        rightSection={<Kbd size="xs">⌘ K</Kbd>}
        rightSectionWidth={52}
        onClick={() => spotlight.open()}
        aria-label="Search orders and pages"
      >
        <span className={classes.searchPlaceholder}>Search orders, cafés…</span>
      </Input>

      <Group gap={6} wrap="nowrap" ml="auto">
        <ActionIcon
          hiddenFrom="sm"
          aria-label="Search orders and pages"
          onClick={() => spotlight.open()}
        >
          <IconSearch size={18} />
        </ActionIcon>
        <NotificationsButton />
        <ActionIcon
          aria-label={`Switch to ${nextScheme} color scheme`}
          onClick={() => setColorScheme(nextScheme)}
        >
          {colorScheme === 'dark' ? <IconSun size={18} /> : <IconMoon size={18} />}
        </ActionIcon>
        <UserMenu />
      </Group>
    </Group>
  );
}
