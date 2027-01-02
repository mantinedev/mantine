import type { ReactNode } from 'react';
import { AppShell } from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import { AppSearch } from '../AppSearch/AppSearch';
import { Header } from '../Header/Header';
import { Navbar } from '../Navbar/Navbar';
import classes from './AppLayout.module.css';

export type PageId = 'orders' | 'roast-schedule' | 'cafes' | 'green-coffee' | 'settings';

interface AppLayoutProps {
  page: PageId;
  onPageChange: (page: PageId) => void;
  children: ReactNode;
}

export function AppLayout({ page, onPageChange, children }: AppLayoutProps) {
  const [navbarOpened, { toggle, close }] = useDisclosure();

  const changePage = (next: PageId) => {
    onPageChange(next);
    close();
  };

  return (
    <AppShell
      header={{ height: 60 }}
      navbar={{ width: 248, breakpoint: 'sm', collapsed: { mobile: !navbarOpened } }}
      padding={{ base: 'sm', sm: 'lg' }}
    >
      <AppShell.Header>
        <Header navbarOpened={navbarOpened} onToggleNavbar={toggle} />
      </AppShell.Header>
      <AppShell.Navbar>
        <Navbar page={page} onPageChange={changePage} />
      </AppShell.Navbar>
      <AppShell.Main className={classes.main}>{children}</AppShell.Main>
      <AppSearch onPageChange={changePage} />
    </AppShell>
  );
}
