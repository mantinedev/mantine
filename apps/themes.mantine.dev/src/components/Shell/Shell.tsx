'use client';

import { AppShell, Burger, RemoveScroll, useMantineColorScheme } from '@mantine/core';
import { useDisclosure, useHotkeys, useMediaQuery } from '@mantine/hooks';
import { AppHeaderContent } from '../AppHeader';
import type { ToolId } from '../AppHeader/AppHeader';
import classes from './Shell.module.css';

interface ShellProps {
  current?: ToolId;
  sidebar: React.ReactNode;
  children: React.ReactNode;
}

export function Shell({ sidebar, children, current = 'editor' }: ShellProps) {
  const [navbarOpened, { toggle: toggleNavbar }] = useDisclosure();
  const { toggleColorScheme } = useMantineColorScheme();
  const isMobile = useMediaQuery('(max-width: 61.99em)', false, {
    getInitialValueInEffect: true,
  });
  useHotkeys([['mod + J', toggleColorScheme]]);

  return (
    <AppShell
      header={{ height: 52 }}
      navbar={{ width: 400, breakpoint: 'md', collapsed: { mobile: !navbarOpened } }}
    >
      <AppShell.Header>
        <AppHeaderContent
          current={current}
          leftSection={
            <Burger
              opened={navbarOpened}
              onClick={toggleNavbar}
              aria-expanded={navbarOpened}
              aria-controls="editor-controls"
              hiddenFrom="md"
              size="sm"
              aria-label={`${navbarOpened ? 'Close' : 'Open'} ${current === 'editor' ? 'theme' : 'layout'} controls`}
            />
          }
        />
      </AppShell.Header>
      <RemoveScroll enabled={navbarOpened && isMobile}>
        <AppShell.Navbar
          id="editor-controls"
          className={classes.navbar}
          inert={isMobile && !navbarOpened}
        >
          {sidebar}
        </AppShell.Navbar>
      </RemoveScroll>
      <AppShell.Main>{children}</AppShell.Main>
    </AppShell>
  );
}
