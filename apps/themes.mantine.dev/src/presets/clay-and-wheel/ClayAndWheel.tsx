'use client';

import { useMemo, useRef, useState } from 'react';
import { Anchor, Avatar, Drawer, ScrollArea, Title } from '@mantine/core';
import { Notifications } from '@mantine/notifications';
import { PresetFrame } from '@/components/PresetFrame';
import { PresetProvider } from '@/components/PresetProvider';
import { usePresetNotifications } from '@/components/use-preset-notifications';
import { CourseOutline } from './CourseOutline';
import { CURRENT_LESSON, modules as initialModules } from './data';
import { LessonPlayer } from './LessonPlayer';
import { LessonTabs } from './LessonTabs';
import { NotesAndNext } from './NotesAndNext';
import { Quiz } from './Quiz';
import { cssVariablesResolver, theme } from './theme';
import { TopBar } from './TopBar';
import { usePlayer } from './use-player';
import classes from './ClayAndWheel.module.css';

const FONTS_URL =
  'https://fonts.googleapis.com/css2?family=Red+Hat+Display:wght@500;600;700&family=Red+Hat+Text:ital,wght@0,400;0,500;0,600;1,400&display=swap';

function Lesson() {
  const [complete, setComplete] = useState(false);
  const [outlineOpened, setOutlineOpened] = useState(false);
  const [openedModules, setOpenedModules] = useState(['0']);
  const { store: snackbarStore, show: showToast } = usePresetNotifications();
  const playerRef = useRef<HTMLDivElement>(null);
  const player = usePlayer();

  const modules = useMemo(
    () =>
      initialModules.map((module) => ({
        ...module,
        lessons: module.lessons.map((lesson) =>
          lesson.name === CURRENT_LESSON && complete
            ? { ...lesson, state: 'done' as const }
            : lesson
        ),
      })),
    [complete]
  );

  const doneCount = complete ? 5 : 4;

  const toggleComplete = () => {
    setComplete(!complete);
    showToast(complete ? 'Lesson 4 marked as not complete' : 'Lesson 4 marked complete');
  };

  const seek = (time: number) => {
    player.setTime(time);
    player.setPlaying(true);
    playerRef.current?.scrollIntoView({ block: 'nearest' });
  };

  const outline = (
    <CourseOutline
      modules={modules}
      openedModules={openedModules}
      onOpenedModulesChange={setOpenedModules}
    />
  );

  return (
    <>
      <div className={classes.root}>
        <TopBar
          doneCount={doneCount}
          outlineOpened={outlineOpened}
          onOutlineToggle={() => setOutlineOpened((opened) => !opened)}
        />

        <div className={classes.layout}>
          <nav className={classes.outline} aria-label="Course outline">
            <ScrollArea.Autosize mah="calc(100vh - 64px)" type="hover" scrollbarSize={8}>
              <div className={classes.outlineContent}>{outline}</div>
            </ScrollArea.Autosize>
          </nav>

          <main className={classes.main}>
            <div>
              <Anchor href="#" c="inherit" size="sm" onClick={(event) => event.preventDefault()}>
                Module 1, Getting started on the wheel
              </Anchor>
              <Title order={1} className={classes.title}>
                Centering the clay
              </Title>
              <div className={classes.meta}>
                <Avatar variant="filled">AN</Avatar>
                <span>
                  With <b>Akiko Nakamura</b>
                </span>
                <span className={classes.separator} aria-hidden />
                <span>Lesson 4, 14 min video</span>
              </div>
            </div>

            <LessonPlayer ref={playerRef} player={player} />
            <LessonTabs onSeek={seek} onToast={showToast} />
            <Quiz />
            <NotesAndNext complete={complete} onCompleteToggle={toggleComplete} />
          </main>
        </div>

        <Drawer
          opened={outlineOpened}
          onClose={() => setOutlineOpened(false)}
          withinPortal={false}
          lockScroll={false}
          withCloseButton={false}
          size="min(320px, 88%)"
          className={classes.drawer}
          classNames={{ content: classes.drawerContent, body: classes.drawerBody }}
          aria-label="Course outline"
        >
          <ScrollArea.Autosize mah="100vh" type="hover" scrollbarSize={8}>
            <div className={classes.outlineContent}>{outline}</div>
          </ScrollArea.Autosize>
        </Drawer>
      </div>

      <Notifications
        store={snackbarStore}
        presentation="snackbar"
        limit={1}
        autoClose={2400}
        transitionDuration={150}
        classNames={{ root: classes.snackbarRoot }}
      />
    </>
  );
}

export function ClayAndWheel() {
  return (
    <>
      <link rel="stylesheet" href={FONTS_URL} precedence="default" />
      <PresetProvider theme={theme} cssVariablesResolver={cssVariablesResolver}>
        <PresetFrame>
          <Lesson />
        </PresetFrame>
      </PresetProvider>
    </>
  );
}
