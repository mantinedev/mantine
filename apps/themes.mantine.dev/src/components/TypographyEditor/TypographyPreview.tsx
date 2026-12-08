'use client';

import { useRef } from 'react';
import { IconArticle, IconCode, IconTypography } from '@tabler/icons-react';
import {
  type MantineThemeOverride,
  MantineProvider,
  Tabs,
  useComputedColorScheme,
} from '@mantine/core';
import { useLocalStorage } from '@mantine/hooks';
import { Article } from './Article';
import { CodeSamples } from './CodeSamples';
import type { TypographyState } from './params';
import { Specimen } from './Specimen';
import classes from './TypographyEditor.module.css';

const PREVIEW_ID = 'typography-preview';

type PreviewTab = 'elements' | 'article' | 'code';

interface PreviewFrameProps {
  theme: MantineThemeOverride;
  smoothing: boolean;
  framed?: boolean;
  children: React.ReactNode;
}

function PreviewFrame({ theme, smoothing, framed, children }: PreviewFrameProps) {
  const ref = useRef<HTMLDivElement>(null);
  const scheme = useComputedColorScheme('light', { getInitialValueInEffect: true });

  return (
    <div
      ref={ref}
      id={PREVIEW_ID}
      className={classes.preview}
      data-framed={framed || undefined}
      data-smoothing={smoothing || undefined}
    >
      <MantineProvider
        theme={theme}
        cssVariablesSelector={`#${PREVIEW_ID}`}
        getRootElement={() => ref.current ?? undefined}
        forceColorScheme={scheme}
        withGlobalClasses={false}
      >
        {children}
      </MantineProvider>
    </div>
  );
}

interface TypographyPreviewProps {
  theme: MantineThemeOverride;
  state: TypographyState;
}

export function TypographyPreview({ theme, state }: TypographyPreviewProps) {
  const [tab, setTab] = useLocalStorage<PreviewTab>({
    key: 'typography-preview-tab',
    defaultValue: 'elements',
    getInitialValueInEffect: true,
  });

  return (
    <Tabs
      variant="pills"
      radius="xl"
      value={tab}
      onChange={(value) => value && setTab(value as PreviewTab)}
      keepMounted={false}
      className={classes.previewColumn}
      classNames={{ tab: classes.previewTab, panel: classes.previewPanel }}
    >
      <Tabs.List>
        <Tabs.Tab value="elements" leftSection={<IconTypography size={16} stroke={1.5} />}>
          Elements
        </Tabs.Tab>
        <Tabs.Tab value="article" leftSection={<IconArticle size={16} stroke={1.5} />}>
          Article
        </Tabs.Tab>
        <Tabs.Tab value="code" leftSection={<IconCode size={16} stroke={1.5} />}>
          Code
        </Tabs.Tab>
      </Tabs.List>

      <Tabs.Panel value="elements">
        <PreviewFrame theme={theme} smoothing={state.smoothing}>
          <Specimen state={state} />
        </PreviewFrame>
      </Tabs.Panel>

      <Tabs.Panel value="article">
        <PreviewFrame theme={theme} smoothing={state.smoothing}>
          <Article />
        </PreviewFrame>
      </Tabs.Panel>

      <Tabs.Panel value="code">
        <PreviewFrame theme={theme} smoothing={state.smoothing} framed>
          <CodeSamples />
        </PreviewFrame>
      </Tabs.Panel>
    </Tabs>
  );
}
