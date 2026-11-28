'use client';

import { useMemo } from 'react';
import { IconBraces } from '@tabler/icons-react';
import { CodeHighlightTabs, type CodeHighlightTabsCode } from '@mantine/code-highlight';
import { ScrollArea, Text } from '@mantine/core';
import { getCodeFileIcon } from '@mantinex/dev-icons';
import { getVirtualColorNames } from '@/preview';
import { AgentPrompt } from '../AgentPrompt';
import { generateColorsAgentPrompt } from './agent-prompt';
import { getColorsJson, getThemeCode, type Palette } from './palette';
import classes from './ColorsGenerator.module.css';

interface CodeOutputProps {
  name: string;
  light: Palette;
  dark: Palette | null;
}

export function CodeOutput({ name, light, dark }: CodeOutputProps) {
  const themeCode = useMemo(() => getThemeCode({ name, light, dark }), [name, light, dark]);
  const files = useMemo<CodeHighlightTabsCode[]>(
    () => [
      { fileName: 'theme.ts', language: 'tsx', code: themeCode },
      {
        fileName: 'colors.json',
        language: 'json',
        icon: <IconBraces size={14} aria-hidden />,
        code: getColorsJson({ light, dark }),
      },
    ],
    [themeCode, light, dark]
  );

  const getPrompt = () =>
    generateColorsAgentPrompt({
      url: window.location.href,
      name,
      baseShade: {
        light: light.baseColorIndex,
        dark: (dark ?? light).baseColorIndex,
      },
      virtualNames: dark ? getVirtualColorNames(name) : null,
      file: { fileName: 'theme.ts', language: 'tsx', code: themeCode },
    });

  return (
    <ScrollArea h="100%" scrollbarSize={4}>
      <div className={classes.codeIntro}>
        <AgentPrompt
          description={`Copy a prompt with all shades and paste it into your coding agent, for example Claude Code or Codex. The agent adds ${name} color to the theme of your application.`}
          getPrompt={getPrompt}
        />
        <Text size="sm" className={classes.sectionLabel}>
          Or apply it manually
        </Text>
        <Text size="sm">
          {dark
            ? 'Add the light and dark shades as a virtual color to theme.colors and pass the theme to MantineProvider, as shown in theme.ts. colors.json contains only the arrays of shades.'
            : 'Add the shades to theme.colors and pass the theme to MantineProvider, as shown in theme.ts. colors.json contains only the array of shades.'}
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
