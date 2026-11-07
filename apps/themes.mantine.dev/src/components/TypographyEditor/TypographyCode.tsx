'use client';

import { useMemo } from 'react';
import { CodeHighlightTabs, type CodeHighlightTabsCode } from '@mantine/code-highlight';
import { type MantineThemeOverride, ScrollArea, Text } from '@mantine/core';
import { getCodeFileIcon } from '@mantinex/dev-icons';
import { getThemeExport, type GoogleFont } from '@/preview';
import { AgentPrompt } from '../AgentPrompt';
import { generateFontsCode, generateThemeCode } from '../ThemeCode/generate-code';
import { generateTypographyAgentPrompt } from './agent-prompt';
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

  const getPrompt = () =>
    generateTypographyAgentPrompt({
      url: window.location.href,
      files: files.map((file) => ({
        fileName: file.fileName!,
        language: file.language ?? 'tsx',
        code: file.code,
      })),
      fonts: fonts.map((font) => font.family),
    });

  return (
    <ScrollArea h="100%" scrollbarSize={4}>
      <div className={classes.codeIntro}>
        <AgentPrompt
          description="Copy a prompt with these typography settings and paste it into your coding agent, for example Claude Code or Codex. The agent merges them into the theme of your application."
          getPrompt={getPrompt}
        />
        <Text size="sm" className={classes.sectionLabel}>
          Or apply it manually
        </Text>
        <Text size="sm">
          {fonts.length > 0
            ? 'Pass the theme to MantineProvider and add the font tags from index.html to the head of your page.'
            : 'Pass the theme to MantineProvider. Only the values that differ from the Mantine defaults are included.'}
        </Text>
        <Text size="sm">
          All settings are stored in the URL of this page. Copy the URL to share them or to continue
          editing later.
        </Text>
      </div>
      <CodeHighlightTabs
        code={files}
        getFileIcon={getCodeFileIcon}
        defaultExpanded
        withExpandButton={false}
        className={classes.sidebarCode}
      />
    </ScrollArea>
  );
}
