import { DEFAULT_THEME } from '../../default-theme';
import { defaultCssVariablesResolver } from '../../MantineCssVariables/default-css-variables-resolver';
import { v8CssVariablesResolver } from '../../MantineCssVariables/v8-css-variables-resolver';
import { v9CssVariablesResolver } from '../../MantineCssVariables/v9-css-variables-resolver';
import { virtualColor } from '../../MantineCssVariables/virtual-color/virtual-color';
import { mergeMantineTheme } from '../../merge-mantine-theme/merge-mantine-theme';
import { monochromeColors } from '../../monochrome-colors';
import { colorsTuple } from '../colors-tuple/colors-tuple';
import { defaultVariantColorsResolver } from '../default-variant-colors-resolver/default-variant-colors-resolver';
import { getContrastColor } from './get-contrast-color';

const theme = mergeMantineTheme(DEFAULT_THEME, {
  autoContrast: true,
  primaryColor: 'primary',
  colors: {
    white: colorsTuple('#FFFFFF'),
    black: colorsTuple('#000000'),
    primary: virtualColor({ name: 'primary', dark: 'white', light: 'black' }),
  },
});

describe('@mantine/core/get-contrast-color (virtual colors)', () => {
  it('uses the per-scheme contrast variable for virtual colors, including the primary color', () => {
    expect(getContrastColor({ color: 'primary', theme })).toBe(
      'var(--mantine-color-primary-contrast)'
    );
    expect(getContrastColor({ color: undefined, theme })).toBe(
      'var(--mantine-color-primary-contrast)'
    );
    expect(getContrastColor({ color: 'primary', theme, autoContrast: false })).toBe(
      'var(--mantine-color-white)'
    );
  });

  it('generates per-scheme contrast variable for virtual colors', () => {
    [defaultCssVariablesResolver, v9CssVariablesResolver, v8CssVariablesResolver].forEach(
      (resolver) => {
        const variables = resolver(theme);
        expect(variables.light['--mantine-color-primary-contrast']).toBe(
          'var(--mantine-color-white)'
        );
        expect(variables.dark['--mantine-color-primary-contrast']).toBe(
          'var(--mantine-color-black)'
        );
      }
    );
  });

  it('fixes --mantine-primary-color-contrast for virtual primary colors', () => {
    const variables = defaultCssVariablesResolver(theme);
    expect(variables.light['--mantine-primary-color-contrast']).toBe('var(--mantine-color-white)');
    expect(variables.dark['--mantine-primary-color-contrast']).toBe('var(--mantine-color-black)');
  });

  it('filled variant references the contrast variable for virtual colors when autoContrast is set', () => {
    const colors = defaultVariantColorsResolver({
      color: 'primary',
      theme,
      variant: 'filled',
      autoContrast: true,
    });

    expect(colors.color).toBe('var(--mantine-color-primary-contrast)');
  });

  it('calculates contrast from the requested shade in each backing palette', () => {
    const custom = mergeMantineTheme(theme, {
      colors: { brand: virtualColor({ name: 'brand', light: 'cyan', dark: 'pink' }) },
    });
    expect(
      defaultVariantColorsResolver({ color: 'brand.1', theme: custom, variant: 'filled' }).color
    ).toBe('var(--mantine-color-black)');
    expect(getContrastColor({ color: 'primary.9', theme, colorScheme: 'light' })).toBe(
      'var(--mantine-color-white)'
    );
    expect(getContrastColor({ color: 'primary.9', theme, colorScheme: 'dark' })).toBe(
      'var(--mantine-color-black)'
    );
    expect(
      defaultVariantColorsResolver({ color: 'primary.9', theme, variant: 'filled' }).color
    ).toBe('light-dark(var(--mantine-color-white), var(--mantine-color-black))');
  });

  it('uses configured palettes named black and white for virtual primary contrast', () => {
    const custom = mergeMantineTheme(theme, {
      colors: { black: colorsTuple('#fff'), white: colorsTuple('#000') },
    });
    const variables = defaultCssVariablesResolver(custom);
    expect(variables.light['--mantine-primary-color-contrast']).toBe('var(--mantine-color-black)');
    expect(variables.dark['--mantine-color-primary-contrast']).toBe('var(--mantine-color-white)');
    expect(getContrastColor({ color: 'black', theme: custom })).toBe('var(--mantine-color-white)');
    expect(getContrastColor({ color: 'white', theme: custom })).toBe('var(--mantine-color-black)');
  });

  it('keeps virtual primary and explicit shade contrast disabled when the theme opts out', () => {
    const custom = mergeMantineTheme(theme, { autoContrast: false });
    expect(defaultCssVariablesResolver(custom).dark['--mantine-primary-color-contrast']).toBe(
      'var(--mantine-color-white)'
    );
    expect(
      defaultVariantColorsResolver({ color: 'primary.1', theme: custom, variant: 'filled' }).color
    ).toBe('var(--mantine-color-white)');
  });

  it('keeps literal white distinct from a monochrome primary palette named white', () => {
    const custom = mergeMantineTheme(theme, {
      primaryColor: 'white',
      colors: { white: monochromeColors },
    });
    expect(getContrastColor({ color: 'white', theme: custom })).toBe('var(--mantine-color-black)');
    expect(defaultCssVariablesResolver(custom).light['--mantine-primary-color-contrast']).toBe(
      'var(--mantine-color-white-contrast)'
    );
  });

  it('handles circular and missing virtual palettes', () => {
    const custom = mergeMantineTheme(theme, {
      colors: { brand: virtualColor({ name: 'brand', light: 'brand', dark: 'missing' }) },
    });
    expect(getContrastColor({ color: 'brand.1', theme: custom })).toBe(
      'var(--mantine-color-white)'
    );
  });

  it.each(['brand', 'brand.1'])(
    'keeps %s readable on white with a virtual monochrome source',
    (color) => {
      const custom = mergeMantineTheme(theme, {
        colors: {
          ink: monochromeColors,
          brand: virtualColor({ name: 'brand', light: 'cyan', dark: 'ink' }),
        },
      });
      const result = defaultVariantColorsResolver({ color, theme: custom, variant: 'white' });
      const light = color === 'brand' ? 'filled' : '1';
      expect(result.background).toBe('var(--mantine-color-white)');
      expect(result.color).toBe(
        `light-dark(var(--mantine-color-brand-${light}), var(--mantine-color-black))`
      );
    }
  );

  it('does not use the contrast variable when autoContrast is disabled', () => {
    const colors = defaultVariantColorsResolver({
      color: 'primary',
      theme,
      variant: 'filled',
      autoContrast: false,
    });

    expect(colors.color).toBe('var(--mantine-color-white)');
  });
});
