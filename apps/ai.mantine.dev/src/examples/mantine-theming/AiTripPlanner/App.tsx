import { useState } from 'react';
import { AppShell, Drawer, useMantineColorScheme } from '@mantine/core';
import { useDisclosure, useHotkeys, useMediaQuery } from '@mantine/hooks';
import { ChatHeader } from './components/ChatHeader/ChatHeader';
import { ChatView } from './components/ChatView/ChatView';
import { ItineraryPanel } from './components/ItineraryPanel/ItineraryPanel';
import { Sidebar } from './components/Sidebar/Sidebar';

export function App() {
  const [mobileNavOpened, mobileNav] = useDisclosure(false);
  const [navCollapsed, setNavCollapsed] = useState(false);
  const [asideOpened, setAsideOpened] = useState(true);
  const [drawerOpened, drawer] = useDisclosure(false);
  const isNavDesktop = useMediaQuery('(min-width: 48em)', true);
  const isAsideDesktop = useMediaQuery('(min-width: 75em)', true);
  const { toggleColorScheme } = useMantineColorScheme();

  useHotkeys([['mod+J', toggleColorScheme]], []);

  const collapsed = navCollapsed && isNavDesktop;
  const itineraryVisible = isAsideDesktop ? asideOpened : drawerOpened;

  const toggleItinerary = () => {
    if (isAsideDesktop) {
      setAsideOpened((opened) => !opened);
    } else {
      drawer.toggle();
    }
  };

  return (
    <AppShell
      layout="alt"
      header={{ height: 60 }}
      navbar={{
        width: { sm: collapsed ? 72 : 288 },
        breakpoint: 'sm',
        collapsed: { mobile: !mobileNavOpened },
      }}
      aside={{
        width: { lg: 360, xl: 400 },
        breakpoint: 'lg',
        collapsed: { desktop: !asideOpened, mobile: true },
      }}
    >
      <AppShell.Header>
        <ChatHeader
          navOpened={mobileNavOpened}
          onToggleNav={mobileNav.toggle}
          itineraryOpened={itineraryVisible}
          onToggleItinerary={toggleItinerary}
        />
      </AppShell.Header>

      <AppShell.Navbar>
        <Sidebar
          collapsed={collapsed}
          onToggleCollapsed={() => setNavCollapsed((value) => !value)}
          onNavigate={mobileNav.close}
        />
      </AppShell.Navbar>

      <AppShell.Main>
        <ChatView />
      </AppShell.Main>

      <AppShell.Aside>
        <ItineraryPanel onClose={() => setAsideOpened(false)} />
      </AppShell.Aside>

      <Drawer
        opened={drawerOpened && !isAsideDesktop}
        onClose={drawer.close}
        position="right"
        size="md"
        padding={0}
        withCloseButton={false}
      >
        <ItineraryPanel onClose={drawer.close} />
      </Drawer>
    </AppShell>
  );
}
