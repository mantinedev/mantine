import { DEFAULT_THEME } from '@mantine/core';
import { themeToVars } from './theme-to-vars';

describe('@mantine/vanilla-extract/theme-to-vars', () => {
  it('keeps a custom neutral palette separate from the adaptive neutral scale', () => {
    const { colors } = themeToVars({ colors: { neutral: DEFAULT_THEME.colors.orange } });
    expect(colors.neutral[4]).toBe('var(--mantine-color-neutral-palette-4)');
    expect(colors.neutral.filled).toBe('var(--mantine-color-neutral-filled)');
    expect(colors.orange[4]).toBe('var(--mantine-color-orange-4)');
  });
});
