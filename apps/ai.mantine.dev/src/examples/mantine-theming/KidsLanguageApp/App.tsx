import { useCallback, useMemo, useReducer, useState } from 'react';
import { AppShell, ModalOutlet, useModal } from '@mantine/core';
import { AppHeader } from './components/AppHeader/AppHeader';
import { MobileNav } from './components/MobileNav/MobileNav';
import { ParentsArea } from './components/ParentsArea/ParentsArea';
import { SideNav } from './components/SideNav/SideNav';
import { Lesson } from './lesson/Lesson';
import { BadgesPage } from './pages/BadgesPage/BadgesPage';
import { LeaderboardPage } from './pages/LeaderboardPage/LeaderboardPage';
import { LearnPage } from './pages/LearnPage/LearnPage';
import { PracticePage } from './pages/PracticePage/PracticePage';
import { ProfilePage } from './pages/ProfilePage/ProfilePage';
import { AppContext, appReducer, createInitialState, type PageId } from './state/app-state';
import classes from './App.module.css';

const PAGES: Record<PageId, React.FC> = {
  learn: LearnPage,
  practice: PracticePage,
  badges: BadgesPage,
  leaderboard: LeaderboardPage,
  profile: ProfilePage,
};

export function App() {
  const [state, dispatch] = useReducer(appReducer, undefined, createInitialState);
  const [page, setPageState] = useState<PageId>('learn');

  const lessonModal = useModal({
    fullScreen: true,
    withCloseButton: false,
    padding: 0,
    radius: 0,
    classNames: { body: classes.lessonBody, content: classes.lessonContent },
    transitionProps: { transition: 'slide-up', duration: 250 },
  });

  const parentsModal = useModal({ fullScreenBelow: 'sm', title: "Parents' area" });

  const setPage = useCallback((next: PageId) => {
    setPageState(next);
    window.scrollTo({ top: 0 });
  }, []);

  const openLesson = useCallback(
    (lessonId: string) => {
      lessonModal.open({
        'aria-label': 'Lesson',
        children: <Lesson lessonId={lessonId} onFinish={lessonModal.close} />,
      });
    },
    [lessonModal]
  );

  const openParentsArea = useCallback(() => {
    parentsModal.open({ children: <ParentsArea onDone={parentsModal.close} /> });
  }, [parentsModal]);

  const context = useMemo(
    () => ({ state, dispatch, page, setPage, openLesson, openParentsArea }),
    [state, page, setPage, openLesson, openParentsArea]
  );

  const Page = PAGES[page];

  return (
    <AppContext.Provider value={context}>
      <AppShell
        header={{ height: 68 }}
        navbar={{ width: 240, breakpoint: 'sm', collapsed: { mobile: true } }}
        footer={{ height: { base: 76, sm: 0 } }}
        padding="md"
      >
        <AppShell.Header>
          <AppHeader />
        </AppShell.Header>
        <AppShell.Navbar p="sm" visibleFrom="sm">
          <SideNav />
        </AppShell.Navbar>
        <AppShell.Main className={classes.main}>
          <Page />
        </AppShell.Main>
        <AppShell.Footer hiddenFrom="sm">
          <MobileNav />
        </AppShell.Footer>
      </AppShell>
      {/* Modals render inside the app context so they read live state */}
      <ModalOutlet />
    </AppContext.Provider>
  );
}
