import { DEFAULT_THEME } from '@mantine/core';
import { themeToVars } from './theme-to-vars';

describe('@mantine/vanilla-extract/theme-to-vars', () => {
  it('exposes bright and hover color variables', () => {
    const { colors } = themeToVars({});
    expect(colors.bright).toBe('var(--mantine-color-bright)');
    expect(colors.hover).toBe('var(--mantine-color-hover)');
  });

  it('exposes default and custom font weight variables', () => {
    const { fontWeights } = themeToVars({ fontWeights: { light: '300' } });
    expect(fontWeights.regular).toBe('var(--mantine-font-weight-regular)');
    expect(fontWeights.medium).toBe('var(--mantine-font-weight-medium)');
    expect(fontWeights.bold).toBe('var(--mantine-font-weight-bold)');
    expect(fontWeights.light).toBe('var(--mantine-font-weight-light)');
  });

  it('keeps a custom neutral palette separate from the adaptive neutral scale', () => {
    const { colors } = themeToVars({ colors: { neutral: DEFAULT_THEME.colors.orange } });
    expect(colors.neutral[4]).toBe('var(--mantine-color-neutral-palette-4)');
    expect(colors.neutral.filled).toBe('var(--mantine-color-neutral-filled)');
    expect(colors.orange[4]).toBe('var(--mantine-color-orange-4)');
  });
});
