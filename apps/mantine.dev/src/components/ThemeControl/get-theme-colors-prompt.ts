import { MantineTheme } from '@mantine/core';

export function getThemeColorsPrompt(theme: MantineTheme, colorScheme: 'light' | 'dark') {
  const colors = {
    [theme.primaryColor]: theme.colors[theme.primaryColor],
    gray: theme.colors.gray,
    dark: theme.colors.dark,
  };

  return `Apply these colors from the Mantine documentation theme settings to my application.

Find the existing Mantine theme and root MantineProvider. Merge the following color configuration into the existing theme with createTheme from @mantine/core, preserving unrelated theme settings and component overrides:

\`\`\`tsx
import { createTheme } from '@mantine/core';

const theme = createTheme({
  primaryColor: '${theme.primaryColor}',
  colors: {
${Object.entries(colors)
  .map(([name, shades]) => `    ${name}: ${JSON.stringify(shades)},`)
  .join('\n')}
  },
});
\`\`\`

Pass the merged theme to the existing MantineProvider. The gray and dark arrays contain the exact neutral shades, including the selected tint and any primary-color mixing. Use these values directly; no color generation or mixing dependency is needed.

The selected color scheme is "${colorScheme}". Set defaultColorScheme="${colorScheme}" on the provider and use the application's existing color-scheme controls to apply it if a stored preference overrides the default. Preserve support for switching between light and dark.

Use Mantine theme color references and CSS variables for application surfaces, text, borders and primary actions so they reflect this palette. Preserve the existing layout and behavior.`;
}
