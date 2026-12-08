import { useEffect } from 'react';
import { AppShell } from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import { notifications } from '@mantine/notifications';
import { AppHeader } from './components/AppHeader/AppHeader';
import { AppNavbar } from './components/AppNavbar/AppNavbar';
import { PlaceholderPage } from './components/PlaceholderPage/PlaceholderPage';
import { RunPage } from './components/RunPage/RunPage';
import { RunsPage } from './components/RunsPage/RunsPage';
import { SearchSpotlight } from './components/SearchSpotlight/SearchSpotlight';
import { useRoute } from './state/route';
import { onRunEvent } from './state/runStore';

export function App() {
  const [navOpened, { toggle: toggleNav, close: closeNav }] = useDisclosure(false);
  const route = useRoute();

  useEffect(
    () =>
      onRunEvent((event) => {
        const { run, status } = event;
        if (status === 'passed') {
          notifications.show({
            color: 'green',
            title: `Run #${run.number} passed`,
            message: `${run.projectId} · ${run.commit.message}`,
          });
        } else if (status === 'cancelled') {
          notifications.show({ title: `Run #${run.number} cancelled`, message: run.projectId });
        } else if (status === 'failed') {
          notifications.show({
            color: 'red',
            title: `Run #${run.number} failed`,
            message: run.projectId,
          });
        }
      }),
    []
  );

  useEffect(() => {
    closeNav();
  }, [route.projectId, route.page, route.runNumber, closeNav]);

  return (
    <AppShell
      header={{ height: 56 }}
      navbar={{ width: 260, breakpoint: 'sm', collapsed: { mobile: !navOpened } }}
      padding="md"
    >
      <AppShell.Header>
        <AppHeader navOpened={navOpened} onToggleNav={toggleNav} />
      </AppShell.Header>
      <AppShell.Navbar>
        <AppNavbar />
      </AppShell.Navbar>
      <AppShell.Main>
        {route.page === 'run' && <RunPage />}
        {route.page === 'runs' && <RunsPage />}
        {route.page !== 'run' && route.page !== 'runs' && <PlaceholderPage page={route.page} />}
      </AppShell.Main>
      <SearchSpotlight />
    </AppShell>
  );
}
