import { DEFAULT_THEME } from '../../default-theme';
import { mergeMantineTheme } from '../../merge-mantine-theme/merge-mantine-theme';
import { colorsTuple } from '../colors-tuple/colors-tuple';
import { getContrastColor } from './get-contrast-color';

describe('@mantine/core/get-contrast-color', () => {
  it.each(['bright', 'dimmed'])('resolves %s contrast in both schemes', (color) => {
    const theme = mergeMantineTheme(DEFAULT_THEME, {
      autoContrast: false,
      colors: { gray: colorsTuple('#000'), dark: colorsTuple('#fff') },
    });
    const options = { color, theme, autoContrast: true };
    const white = 'var(--mantine-color-white)';
    const black = 'var(--mantine-color-black)';

    expect(getContrastColor(options)).toBe(`light-dark(${white}, ${black})`);
    expect(getContrastColor({ ...options, colorScheme: 'auto' })).toBe(
      `light-dark(${white}, ${black})`
    );
    expect(getContrastColor({ ...options, colorScheme: 'light' })).toBe(white);
    expect(getContrastColor({ ...options, colorScheme: 'dark' })).toBe(black);
    expect(getContrastColor({ color, theme })).toBe(white);
  });

  it('returns correct contrast color', () => {
    expect(getContrastColor({ color: 'blue', theme: DEFAULT_THEME, autoContrast: true })).toBe(
      'var(--mantine-color-blue-contrast)'
    );
    expect(getContrastColor({ color: 'red', theme: DEFAULT_THEME, autoContrast: true })).toBe(
      'var(--mantine-color-red-contrast)'
    );
    expect(getContrastColor({ color: 'blue', theme: DEFAULT_THEME, colorScheme: 'light' })).toBe(
      'var(--mantine-color-white)'
    );
    expect(getContrastColor({ color: 'yellow.4', theme: DEFAULT_THEME, autoContrast: true })).toBe(
      'var(--mantine-color-black)'
    );
    expect(getContrastColor({ color: 'blue.1', theme: DEFAULT_THEME, autoContrast: true })).toBe(
      'var(--mantine-color-black)'
    );
    expect(getContrastColor({ color: 'lime.5', theme: DEFAULT_THEME, autoContrast: true })).toBe(
      'var(--mantine-color-black)'
    );
  });

  it('always returns white when autoContrast is false', () => {
    expect(getContrastColor({ color: 'blue', theme: DEFAULT_THEME, autoContrast: false })).toBe(
      'var(--mantine-color-white)'
    );
    expect(getContrastColor({ color: 'red', theme: DEFAULT_THEME, autoContrast: false })).toBe(
      'var(--mantine-color-white)'
    );
    expect(getContrastColor({ color: 'yellow.4', theme: DEFAULT_THEME, autoContrast: false })).toBe(
      'var(--mantine-color-white)'
    );
    expect(getContrastColor({ color: 'blue.1', theme: DEFAULT_THEME, autoContrast: false })).toBe(
      'var(--mantine-color-white)'
    );
    expect(getContrastColor({ color: 'lime.5', theme: DEFAULT_THEME, autoContrast: false })).toBe(
      'var(--mantine-color-white)'
    );
  });
});

describe('Phase 4 – autoContrast pipeline handles oklch colors (luminance Phase 0)', () => {
  const lightOklch = 'oklch(0.92 0.05 130)';
  const darkOklch = 'oklch(0.22 0.12 260)';

  const themeWithOklch = mergeMantineTheme(DEFAULT_THEME, {
    colors: {
      lightOklchColor: [
        lightOklch,
        lightOklch,
        lightOklch,
        lightOklch,
        lightOklch,
        lightOklch,
        lightOklch,
        lightOklch,
        lightOklch,
        lightOklch,
      ] as any,
      darkOklchColor: [
        darkOklch,
        darkOklch,
        darkOklch,
        darkOklch,
        darkOklch,
        darkOklch,
        darkOklch,
        darkOklch,
        darkOklch,
        darkOklch,
      ] as any,
    },
  });

  it('returns black for a light oklch background when autoContrast is true', () => {
    expect(
      getContrastColor({ color: 'lightOklchColor.6', theme: themeWithOklch, autoContrast: true })
    ).toBe('var(--mantine-color-black)');
  });

  it('returns white for a dark oklch background when autoContrast is true', () => {
    expect(
      getContrastColor({ color: 'darkOklchColor.6', theme: themeWithOklch, autoContrast: true })
    ).toBe('var(--mantine-color-white)');
  });
});
