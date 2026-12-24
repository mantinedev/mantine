import {
  IconBook,
  IconLogout,
  IconMoon,
  IconSearch,
  IconSettings,
  IconSun,
  IconUser,
} from '@tabler/icons-react';
import {
  ActionIcon,
  Anchor,
  Avatar,
  Breadcrumbs,
  Burger,
  Input,
  Kbd,
  Menu,
  Text,
  Tooltip,
  useComputedColorScheme,
  useMantineColorScheme,
} from '@mantine/core';
import { useHotkeys, useMediaQuery, useOs } from '@mantine/hooks';
import { spotlight } from '@mantine/spotlight';
import { PROJECT_BY_ID, TEAM } from '../../data/runs';
import { navigate, openRun, useRoute } from '../../state/route';
import classes from './AppHeader.module.css';

interface AppHeaderProps {
  navOpened: boolean;
  onToggleNav: () => void;
}

const PAGE_LABELS: Record<string, string> = {
  pipelines: 'Pipelines',
  artifacts: 'Artifacts',
  environments: 'Environments',
  settings: 'Settings',
};

export function AppHeader({ navOpened, onToggleNav }: AppHeaderProps) {
  const route = useRoute();
  const project = PROJECT_BY_ID[route.projectId];
  const os = useOs();
  const isMac = os === 'macos' || os === 'ios';
  const mod = isMac ? '⌘' : 'Ctrl';
  const { setColorScheme } = useMantineColorScheme();
  const computed = useComputedColorScheme('light', { getInitialValueInEffect: true });
  const toggleScheme = () => setColorScheme(computed === 'dark' ? 'light' : 'dark');

  useHotkeys([['mod+J', toggleScheme]]);
  const isPhone = useMediaQuery('(max-width: 48em)');

  const crumbs = [
    <Anchor
      key="project"
      size="sm"
      component="button"
      type="button"
      onClick={() => openRun(project.id)}
      className={classes.crumb}
    >
      {project.name}
    </Anchor>,
  ];
  if (route.page === 'run' || route.page === 'runs') {
    crumbs.push(
      <Anchor
        key="runs"
        size="sm"
        component="button"
        type="button"
        onClick={() => navigate({ page: 'runs' })}
        className={classes.crumb}
      >
        Runs
      </Anchor>
    );
  }
  if (route.page === 'run') {
    crumbs.push(
      <Text key="run" size="sm" aria-current="page" className={classes.current}>
        #{route.runNumber}
      </Text>
    );
  } else if (PAGE_LABELS[route.page]) {
    crumbs.push(
      <Text key="page" size="sm" aria-current="page" className={classes.current}>
        {PAGE_LABELS[route.page]}
      </Text>
    );
  }

  return (
    <div className={classes.root}>
      <Burger
        opened={navOpened}
        onClick={onToggleNav}
        hiddenFrom="sm"
        size="sm"
        aria-label={navOpened ? 'Close navigation' : 'Open navigation'}
      />

      <div className={classes.logo} aria-label="Relay">
        <svg viewBox="0 0 32 32" width={26} height={26} aria-hidden>
          <rect width="32" height="32" rx="7" fill="var(--mantine-primary-color-filled)" />
          <path
            d="M9 22V10h7a4 4 0 0 1 0 8h-7m7 0 6 4"
            fill="none"
            stroke="var(--mantine-primary-color-contrast)"
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        <Text className={classes.logoText} visibleFrom="sm">
          Relay
        </Text>
      </div>

      <Breadcrumbs className={classes.breadcrumbs} separatorMargin={6} aria-label="Breadcrumb">
        {isPhone ? crumbs.slice(-1) : crumbs}
      </Breadcrumbs>

      <Input
        component="button"
        type="button"
        pointer
        className={classes.search}
        leftSection={<IconSearch size={16} />}
        rightSection={<Kbd size="xs">{mod} K</Kbd>}
        rightSectionWidth={56}
        onClick={() => spotlight.open()}
        aria-label="Search projects and runs"
        visibleFrom="sm"
      >
        Search projects and runs
      </Input>

      <Tooltip.Group openDelay={400} closeDelay={100}>
        <div className={classes.actions}>
          <Tooltip label="Search" floatingStrategy="fixed">
            <ActionIcon
              size="lg"
              hiddenFrom="sm"
              onClick={() => spotlight.open()}
              aria-label="Search projects and runs"
            >
              <IconSearch />
            </ActionIcon>
          </Tooltip>
          <Tooltip label={`Toggle color scheme (${mod} J)`} floatingStrategy="fixed">
            <ActionIcon size="lg" onClick={toggleScheme} aria-label="Toggle color scheme">
              {computed === 'dark' ? <IconSun /> : <IconMoon />}
            </ActionIcon>
          </Tooltip>

          <Menu position="bottom-end" width={220} floatingStrategy="fixed">
            <Menu.Target>
              <ActionIcon
                variant="default"
                size="lg"
                radius="xl"
                aria-label="Account menu"
                className={classes.avatarButton}
              >
                <Avatar size={30} color="relay" radius="xl">
                  PR
                </Avatar>
              </ActionIcon>
            </Menu.Target>
            <Menu.Dropdown>
              <div className={classes.userBlock}>
                <Text className={classes.userName}>{TEAM.user.name}</Text>
                <Text size="sm">{TEAM.user.email}</Text>
              </div>
              <Menu.Divider />
              <Menu.Item leftSection={<IconUser />}>Profile</Menu.Item>
              <Menu.Item
                leftSection={<IconSettings />}
                onClick={() => navigate({ page: 'settings' })}
              >
                Team settings
              </Menu.Item>
              <Menu.Item leftSection={<IconBook />}>Documentation</Menu.Item>
              <Menu.Divider />
              <Menu.Item leftSection={<IconLogout />}>Sign out</Menu.Item>
            </Menu.Dropdown>
          </Menu>
        </div>
      </Tooltip.Group>
    </div>
  );
}
