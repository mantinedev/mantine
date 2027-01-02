import {
  type AgentPromptFile,
  FINAL_STEPS,
  formatFile,
  formatSteps,
  getHardcodedValuesStep,
  getVersionRequirements,
} from '../ThemeCode/agent-prompt';

export interface ColorsAgentPromptInput {
  /** Colors generator URL with all settings */
  url: string;

  /** Key of the color in `theme.colors` */
  name: string;

  /** Index of the shade used by filled components in light and dark color schemes */
  baseShade: { light: number; dark: number };

  /** Names of the light and dark palettes when the color has different shades in light and dark color schemes */
  virtualNames: { light: string; dark: string } | null;

  /** Generated example with the color, the same as in the code tab */
  file: AgentPromptFile;
}

export function generateColorsAgentPrompt({
  url,
  name,
  baseShade,
  virtualNames,
  file,
}: ColorsAgentPromptInput) {
  const shade =
    baseShade.light === baseShade.dark
      ? `shade ${baseShade.light}`
      : `shade ${baseShade.light} in light and ${baseShade.dark} in dark color scheme`;

  const steps = formatSteps([
    'Find the component that renders `MantineProvider` and the current theme object, usually created with `createTheme` in a separate file. If the application has no theme, create one in `theme.ts` next to that component and pass it to `MantineProvider`.',
    virtualNames
      ? `Add \`${virtualNames.light}\` and \`${virtualNames.dark}\` palettes and the \`${name}\` virtual color to \`colors\` of the theme, as shown in \`${file.fileName}\`. If the theme already has colors with these names, replace them. Keep all other theme values unchanged.`
      : `Add the \`${name}\` palette to \`colors\` of the theme, as shown in \`${file.fileName}\`. If the theme already has a color with this name, replace it. Keep all other theme values unchanged.`,
    `\`${file.fileName}\` also sets \`primaryColor\` and \`primaryShade\` (${shade}). Ask the user whether \`${name}\` should become the primary color and apply these two values only if they confirm.`,
    getHardcodedValuesStep(
      `colors (hex values, \`color="blue"\` and other palette names) where the \`${name}\` color is meant`
    ),
    ...FINAL_STEPS,
  ]);

  return [
    `# Add ${name} color to the Mantine theme`,
    '',
    `Add the \`${name}\` color below to the Mantine theme of this application. The color was created in the Mantine colors generator. Open ${url} to see the shades and to edit them.`,
    '',
    virtualNames
      ? 'The color has different shades in light and dark color schemes. Each set has 10 shades, from the lightest (0) to the darkest (9).'
      : 'The color has 10 shades, from the lightest (0) to the darkest (9).',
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
    formatFile(file),
    '',
  ].join('\n');
}
