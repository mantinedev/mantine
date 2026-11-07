import {
  type AgentPromptFile,
  FINAL_STEPS,
  formatFile,
  formatSteps,
  getFontsStep,
  getHardcodedValuesStep,
  getVersionRequirements,
} from '../ThemeCode/agent-prompt';

export interface TypographyAgentPromptInput {
  /** Typography editor URL with all settings */
  url: string;

  /** Generated files, the same as in the code tab */
  files: AgentPromptFile[];

  /** Google Fonts families used by the settings */
  fonts: string[];
}

const TYPOGRAPHY_KEYS =
  '`fontFamily`, `fontFamilyMonospace`, `fontSmoothing`, `fontWeights`, `fontSizes`, `lineHeights` and `headings`';

export function generateTypographyAgentPrompt({ url, files, fonts }: TypographyAgentPromptInput) {
  const steps = formatSteps([
    'Find the component that renders `MantineProvider` and the current theme object, usually created with `createTheme` in a separate file. If the application has no theme, save `theme.ts` from the files below next to that component and pass it to `MantineProvider`.',
    `Merge the typography values of \`theme.ts\` into the existing theme: ${TYPOGRAPHY_KEYS}. A typography value missing from \`theme.ts\` means the Mantine default, so remove existing overrides of these keys that \`theme.ts\` does not set. Keep all other theme values (colors, radius, spacing, shadows, \`components\` and others) unchanged.`,
    getFontsStep(fonts),
    getHardcodedValuesStep('font families, font sizes, line heights and font weights'),
    ...FINAL_STEPS,
  ]);

  return [
    '# Apply Mantine typography settings',
    '',
    `Apply the typography settings below to the Mantine theme of this application. The settings were created in the Mantine typography editor. Open ${url} to see the preview and to edit them.`,
    '',
    'The settings contain only values that differ from the Mantine defaults. Only fonts, font sizes, line heights, font weights and headings change, the rest of the theme stays as it is.',
    '',
    '## Requirements',
    '',
    ...getVersionRequirements(),
    '',
    '## Steps',
    '',
    ...steps,
    '',
    '## Files',
    '',
    files.map(formatFile).join('\n\n'),
    '',
  ].join('\n');
}
