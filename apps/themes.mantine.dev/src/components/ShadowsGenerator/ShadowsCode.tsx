'use client';

import { CodeHighlight } from '@mantine/code-highlight';
import { Text } from '@mantine/core';
import { createShadows, SHADOW_SIZES, type ShadowSettings } from '@/preview';
import classes from './ShadowsGenerator.module.css';

function getThemeCode(settings: ShadowSettings) {
  const shadows = createShadows(settings);
  const entries = SHADOW_SIZES.map((size) => `    ${size}: '${shadows[size]}',`).join('\n');

  return `import { createTheme, MantineProvider } from '@mantine/core';

const theme = createTheme({
  shadows: {
${entries}
  },
});

function Demo() {
  return (
    <MantineProvider theme={theme}>
      {/* Your app here */}
    </MantineProvider>
  );
}
`;
}

interface ShadowsCodeProps {
  settings: ShadowSettings;
}

export function ShadowsCode({ settings }: ShadowsCodeProps) {
  return (
    <div>
      <Text size="sm" className={classes.sectionLabel} mb="sm">
        Usage with MantineProvider
      </Text>
      <CodeHighlight code={getThemeCode(settings)} language="tsx" className={classes.codeBlock} />
    </div>
  );
}
