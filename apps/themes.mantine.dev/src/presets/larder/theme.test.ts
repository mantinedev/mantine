import { describe, expect, it } from '@jest/globals';
import { DEFAULT_THEME, type MantineColorShade, mergeMantineTheme } from '@mantine/core';
import { cssVariablesResolver, theme } from './theme';

describe('larder preset theme', () => {
  it('updates dark primary contrast when the shade or color changes', () => {
    const contrast = (primaryColor: string, dark: MantineColorShade) =>
      cssVariablesResolver(
        mergeMantineTheme(mergeMantineTheme(DEFAULT_THEME, theme), {
          primaryColor,
          primaryShade: { light: 6, dark },
        })
      ).dark['--mantine-primary-color-contrast'];

    expect(contrast('tomato', 9)).toBe('var(--mantine-color-white)');
    expect(contrast('blue', 9)).toBe('var(--mantine-color-white)');
    expect(contrast('yellow', 3)).toBe('var(--mantine-color-black)');
  });

  it('uses a dark hover shade when the selected dark shade is 9', () => {
    const resolvedTheme = mergeMantineTheme(mergeMantineTheme(DEFAULT_THEME, theme), {
      primaryShade: { light: 6, dark: 9 },
    });

    expect(cssVariablesResolver(resolvedTheme).dark['--mantine-color-tomato-filled-hover']).toBe(
      'var(--mantine-color-tomato-8)'
    );
  });

  it('keeps a light hover shade when the selected dark shade still uses dark text', () => {
    const resolvedTheme = mergeMantineTheme(mergeMantineTheme(DEFAULT_THEME, theme), {
      primaryShade: { light: 6, dark: 5 },
    });

    expect(cssVariablesResolver(resolvedTheme).dark['--mantine-color-tomato-filled-hover']).toBe(
      'var(--mantine-color-tomato-3)'
    );
  });
});
