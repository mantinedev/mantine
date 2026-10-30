'use client';

import { useMemo } from 'react';
import { CodeHighlightTabs, type CodeHighlightTabsCode } from '@mantine/code-highlight';
import { type MantineThemeOverride, Text } from '@mantine/core';
import { getCodeFileIcon } from '@mantinex/dev-icons';
import { getThemeExport, type GoogleFont } from '@/preview';
import { generateFontsCode, generateThemeCode } from '../ThemeCode/generate-code';
import classes from './TypographyEditor.module.css';

interface TypographyCodeProps {
  theme: MantineThemeOverride;
  fonts: GoogleFont[];
}

export function TypographyCode({ theme, fonts }: TypographyCodeProps) {
  const files = useMemo<CodeHighlightTabsCode[]>(() => {
    const themeExport = getThemeExport(theme, undefined);
    const fontsCode = generateFontsCode(fonts);
    return [
      { fileName: 'theme.ts', language: 'tsx', code: generateThemeCode(themeExport, null) },
      ...(fontsCode ? [{ fileName: 'index.html', language: 'html', code: fontsCode }] : []),
    ];
  }, [theme, fonts]);

  return (
    <div>
      <Text size="sm" className={classes.sectionLabel}>
        Theme code
      </Text>
      <Text size="sm" mb="sm">
        {fonts.length > 0
          ? 'Pass the theme to MantineProvider and add the font tags from index.html to the head of your page.'
          : 'Pass the theme to MantineProvider. Only the values that differ from the Mantine defaults are included.'}
      </Text>
      <CodeHighlightTabs
        code={files}
        getFileIcon={getCodeFileIcon}
        defaultExpanded
        withExpandButton={false}
        className={classes.code}
      />
    </div>
  );
}
