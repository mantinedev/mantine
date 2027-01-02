'use client';

import { AppShell, Burger, Group, ScrollArea } from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import { usePathname } from '../../lib/router';
import { HeaderSearch } from '../HeaderSearch/HeaderSearch';
import { useNavigationGuard } from '../NavigationGuard/NavigationGuardProvider';
import { ShowSwitcher } from '../ShowSwitcher/ShowSwitcher';
import { UserMenu } from '../UserMenu/UserMenu';
import { AppBreadcrumbs } from './AppBreadcrumbs/AppBreadcrumbs';
import { AppNavigation } from './AppNavigation';
import { ColorSchemeToggle } from './ColorSchemeToggle/ColorSchemeToggle';
import classes from './AppFrame.module.css';

export function AppFrame({ children }: { children: React.ReactNode }) {
  const [opened, { toggle, close }] = useDisclosure();
  const pathname = usePathname();
  const { navigate } = useNavigationGuard();

  const handleNavigate = (href: string) => {
    close();
    if (href !== pathname) {
      navigate(href);
    }
  };

  return (
    <AppShell
      header={{ height: 60 }}
      navbar={{ width: 272, breakpoint: 'sm', collapsed: { mobile: !opened } }}
      padding="md"
    >
      <AppShell.Header>
        <Group h="100%" px="md" gap="sm" wrap="nowrap">
          <Burger
            opened={opened}
            onClick={toggle}
            hiddenFrom="sm"
            size="sm"
            aria-label={opened ? 'Close navigation' : 'Open navigation'}
          />
          <AppBreadcrumbs onNavigate={handleNavigate} />
          <Group gap="xs" wrap="nowrap" className={classes.headerActions}>
            <HeaderSearch onNavigate={handleNavigate} />
            <ColorSchemeToggle />
          </Group>
        </Group>
      </AppShell.Header>

      <AppShell.Navbar>
        <AppShell.Section p="sm">
          <ShowSwitcher onSwitched={close} />
        </AppShell.Section>
        <AppShell.Section grow component={ScrollArea} px="sm">
          <AppNavigation pathname={pathname} onNavigate={handleNavigate} />
        </AppShell.Section>
        <AppShell.Section p="sm" className={classes.userSection}>
          <UserMenu />
        </AppShell.Section>
      </AppShell.Navbar>

      <AppShell.Main className={classes.main}>{children}</AppShell.Main>
    </AppShell>
  );
}
