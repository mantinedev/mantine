'use client';

import { Suspense, useMemo } from 'react';
import { IconAdjustments, IconCode } from '@tabler/icons-react';
import { ScrollArea, Tabs, useMantineColorScheme } from '@mantine/core';
import { useHotkeys } from '@mantine/hooks';
import { useGoogleFonts } from '@/hooks/use-google-fonts';
import { getGoogleFontsUrl, useStylesheets } from '@/preview';
import { AppHeader } from '../AppHeader';
import { useTypographyParams } from './params';
import { buildTypographyTheme } from './theme';
import { TypographyCode } from './TypographyCode';
import { TypographyControls } from './TypographyControls';
import { TypographyPreview } from './TypographyPreview';
import classes from './TypographyEditor.module.css';

function TypographyPage() {
  const { state, update, reset } = useTypographyParams();
  const fonts = useGoogleFonts([state.font, state.headingsFont, state.monoFont]);

  const theme = useMemo(() => buildTypographyTheme(state, fonts), [state, fonts]);
  const fontList = useMemo(() => Array.from(fonts.values()), [fonts]);
  useStylesheets([getGoogleFontsUrl(fontList)]);

  return (
    <main className={classes.main}>
      <aside className={classes.controls} aria-label="Typography settings">
        <Tabs
          color="monochrome"
          defaultValue="editor"
          keepMounted={false}
          classNames={{
            root: classes.sidebarTabs,
            list: classes.sidebarTabsList,
            tab: classes.sidebarTab,
            tabSection: classes.sidebarTabSection,
            tabLabel: classes.sidebarTabLabel,
            panel: classes.sidebarPanel,
          }}
        >
          <Tabs.List grow>
            <Tabs.Tab value="editor" leftSection={<IconAdjustments size={20} stroke={1.5} />}>
              Editor
            </Tabs.Tab>
            <Tabs.Tab value="code" leftSection={<IconCode size={20} stroke={1.5} />}>
              Code
            </Tabs.Tab>
          </Tabs.List>

          <Tabs.Panel value="editor">
            <ScrollArea h="100%" scrollbarSize={4}>
              <div className={classes.controlsInner}>
                <TypographyControls state={state} onChange={update} onReset={reset} />
              </div>
            </ScrollArea>
          </Tabs.Panel>

          <Tabs.Panel value="code">
            <TypographyCode theme={theme} fonts={fontList} />
          </Tabs.Panel>
        </Tabs>
      </aside>

      <div className={classes.content}>
        <TypographyPreview theme={theme} state={state} />
      </div>
    </main>
  );
}

export function TypographyEditor() {
  const { toggleColorScheme } = useMantineColorScheme();
  useHotkeys([['mod + J', toggleColorScheme]]);

  return (
    <>
      <AppHeader current="typography" />
      <Suspense>
        <TypographyPage />
      </Suspense>
    </>
  );
}
