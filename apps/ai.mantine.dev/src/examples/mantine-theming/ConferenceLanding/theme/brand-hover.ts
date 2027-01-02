import { getContrastColor, getPrimaryContrastColor, type MantineTheme } from '@mantine/core';

export function shouldUseBrandHover(theme: MantineTheme, brand: string, hoverColor: string) {
  return (
    theme.primaryColor === brand &&
    getPrimaryContrastColor(theme, 'dark') ===
      getContrastColor({ color: hoverColor, theme, colorScheme: 'dark', autoContrast: true })
  );
}
