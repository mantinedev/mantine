import { DEFAULT_THEME } from '../../default-theme';
import { defaultVariantColorsResolver } from './default-variant-colors-resolver';

describe('@mantine/core/default-variant-colors-resolver', () => {
  it('uses scheme-aware contrast for unshaded filled colors', () => {
    expect(
      defaultVariantColorsResolver({ color: 'blue', theme: DEFAULT_THEME, variant: 'filled' }).color
    ).toBe('var(--mantine-color-blue-contrast)');
    expect(
      defaultVariantColorsResolver({ color: 'blue.1', theme: DEFAULT_THEME, variant: 'filled' })
        .color
    ).toBe('var(--mantine-color-black)');
    expect(
      defaultVariantColorsResolver({
        color: 'blue',
        theme: DEFAULT_THEME,
        variant: 'filled',
        autoContrast: false,
      }).color
    ).toBe('var(--mantine-color-white)');
  });

  it('uses subtle-color for subtle and transparent variants', () => {
    ['subtle', 'transparent'].forEach((variant) => {
      expect(
        defaultVariantColorsResolver({ color: 'blue', theme: DEFAULT_THEME, variant }).color
      ).toBe('var(--mantine-color-blue-subtle-color)');
    });
  });

  it('keeps light-color for light variant', () => {
    expect(
      defaultVariantColorsResolver({ color: 'blue', theme: DEFAULT_THEME, variant: 'light' }).color
    ).toBe('var(--mantine-color-blue-light-color)');
  });
});
