'use client';

import { Suspense, useMemo } from 'react';
import { Text, Title, useMantineColorScheme } from '@mantine/core';
import { useHotkeys, useLocalStorage } from '@mantine/hooks';
import { useGoogleFonts } from '@/hooks/use-google-fonts';
import { getGoogleFontsUrl, useStylesheets } from '@/preview';
import { ToolHeader } from '../ToolHeader';
import type { ArticleMode } from './Article';
import { useTypographyParams } from './params';
import { buildTypographyTheme } from './theme';
import { TypographyCode } from './TypographyCode';
import { TypographyControls } from './TypographyControls';
import { TypographyPreview } from './TypographyPreview';
import classes from './TypographyEditor.module.css';

function TypographyPage() {
  const { state, update, reset } = useTypographyParams();
  const fonts = useGoogleFonts([state.font, state.headingsFont, state.monoFont]);
  const [mode, setMode] = useLocalStorage<ArticleMode>({
    key: 'typography-article-mode',
    defaultValue: 'components',
    getInitialValueInEffect: true,
  });

  const theme = useMemo(() => buildTypographyTheme(state, fonts), [state, fonts]);
  const fontList = useMemo(() => Array.from(fonts.values()), [fonts]);
  useStylesheets([getGoogleFontsUrl(fontList)]);

  return (
    <main className={classes.main}>
      <aside className={classes.controls}>
        <TypographyControls state={state} onChange={update} onReset={reset} />
      </aside>

      <div className={classes.content}>
        <div className={classes.intro}>
          <Title order={1} className={classes.title}>
            Mantine typography editor
          </Title>
          <Text size="sm" className={classes.description}>
            Pick fonts, sizes, line heights and weights and read the result as an article. Every
            change is stored in the URL, copy it to share the settings or to continue later.
          </Text>
        </div>

        <TypographyPreview
          theme={theme}
          smoothing={state.smoothing}
          mode={mode}
          onModeChange={setMode}
        />

        <TypographyCode theme={theme} fonts={fontList} />
      </div>
    </main>
  );
}

export function TypographyEditor() {
  const { toggleColorScheme } = useMantineColorScheme();
  useHotkeys([['mod + J', toggleColorScheme]]);

  return (
    <>
      <ToolHeader current="typography" />
      <Suspense>
        <TypographyPage />
      </Suspense>
    </>
  );
}
