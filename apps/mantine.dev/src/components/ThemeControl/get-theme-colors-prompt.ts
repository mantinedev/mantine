import { MantineTheme, monochromeColors } from '@mantine/core';

export function getThemeColorsPrompt(theme: MantineTheme, colorScheme: 'light' | 'dark') {
  const colors = Object.entries({
    [theme.primaryColor]: theme.colors[theme.primaryColor],
    gray: theme.colors.gray,
    dark: theme.colors.dark,
  });
  const usesMonochrome = colors.some(([, shades]) => shades === monochromeColors);

  return `Apply these colors from the Mantine documentation theme settings to my application.

Find the existing Mantine theme and root MantineProvider. Merge the following color configuration into the existing theme with createTheme from @mantine/core, preserving unrelated theme settings and component overrides:

\`\`\`tsx
import { createTheme${usesMonochrome ? ', monochromeColors' : ''} } from '@mantine/core';

const theme = createTheme({
  primaryColor: '${theme.primaryColor}',
  colors: {
${colors
  .map(
    ([name, shades]) =>
      `    ${name}: ${shades === monochromeColors ? 'monochromeColors' : JSON.stringify(shades)},`
  )
  .join('\n')}
  },
});
\`\`\`

Pass the merged theme to the existing MantineProvider. The gray and dark arrays contain the exact neutral shades, including the selected tint and any primary-color mixing. Use these values directly; no color generation or mixing dependency is needed.

The selected color scheme is "${colorScheme}". Set defaultColorScheme="${colorScheme}" on the provider and use the application's existing color-scheme controls to apply it if a stored preference overrides the default. Preserve support for switching between light and dark.

Use theme colors and CSS variables for surfaces, text, borders and primary actions without changing layout or behavior.`;
}
