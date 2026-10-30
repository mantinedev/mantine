'use client';

import { useRef } from 'react';
import {
  type MantineThemeOverride,
  MantineProvider,
  SegmentedControl,
  Text,
  useComputedColorScheme,
} from '@mantine/core';
import { Article, type ArticleMode } from './Article';
import classes from './TypographyEditor.module.css';

const PREVIEW_ID = 'typography-preview';

const MODES: { value: ArticleMode; label: string }[] = [
  { value: 'components', label: 'Components' },
  { value: 'html', label: 'HTML' },
];

interface TypographyPreviewProps {
  theme: MantineThemeOverride;
  smoothing: boolean;
  mode: ArticleMode;
  onModeChange: (mode: ArticleMode) => void;
}

export function TypographyPreview({
  theme,
  smoothing,
  mode,
  onModeChange,
}: TypographyPreviewProps) {
  const ref = useRef<HTMLDivElement>(null);
  const scheme = useComputedColorScheme('light', { getInitialValueInEffect: true });

  return (
    <div className={classes.previewColumn}>
      <div className={classes.previewHead}>
        <Text size="sm" className={classes.previewHint}>
          {mode === 'components'
            ? 'Rendered with Title, Text, List, Blockquote, Code and Table components'
            : 'Plain HTML rendered inside the Typography component'}
        </Text>
        <SegmentedControl
          size="xs"
          value={mode}
          onChange={(value) => onModeChange(value as ArticleMode)}
          data={MODES}
          aria-label="Article rendering"
        />
      </div>

      <div
        ref={ref}
        id={PREVIEW_ID}
        className={classes.preview}
        data-smoothing={smoothing || undefined}
      >
        <MantineProvider
          theme={theme}
          cssVariablesSelector={`#${PREVIEW_ID}`}
          getRootElement={() => ref.current ?? undefined}
          forceColorScheme={scheme}
          withGlobalClasses={false}
        >
          <Article mode={mode} />
        </MantineProvider>
      </div>
    </div>
  );
}
