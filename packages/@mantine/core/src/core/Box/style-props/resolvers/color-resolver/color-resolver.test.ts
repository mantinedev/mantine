import { DEFAULT_THEME } from '../../../../MantineProvider';
import { colorResolver } from './color-resolver';

describe('@mantine/core/Box/color-resolver', () => {
  it('resolves theme color', () => {
    expect(colorResolver('red', DEFAULT_THEME)).toBe('var(--mantine-color-red-filled)');
    expect(colorResolver('red.5', DEFAULT_THEME)).toBe('var(--mantine-color-red-5)');
  });

  it('resolves non theme color', () => {
    expect(colorResolver('#FEFEFE', DEFAULT_THEME)).toBe('#FEFEFE');
  });

  it('throws error if color is not string', () => {
    expect(() => colorResolver(1 as any, DEFAULT_THEME)).toThrow();
  });

  it('resolves white and black colors', () => {
    expect(colorResolver('white', DEFAULT_THEME)).toBe('var(--mantine-color-white)');
    expect(colorResolver('black', DEFAULT_THEME)).toBe('var(--mantine-color-black)');
  });

  it('resolves dimmed and bright colors', () => {
    expect(colorResolver('dimmed', DEFAULT_THEME)).toBe('var(--mantine-color-dimmed)');
    expect(colorResolver('bright', DEFAULT_THEME)).toBe('var(--mantine-color-bright)');
  });

  it('preserves custom theme colors with surface names', () => {
    const theme = {
      ...DEFAULT_THEME,
      colors: { ...DEFAULT_THEME.colors, 'surface-panel': DEFAULT_THEME.colors.blue },
    };

    expect(colorResolver('surface-panel', theme)).toBe('var(--mantine-color-surface-panel-filled)');
    expect(colorResolver('surface-panel.5', theme)).toBe('var(--mantine-color-surface-panel-5)');
  });

  it('leaves unknown surface names unchanged', () => {
    expect(colorResolver('surface-custom', DEFAULT_THEME)).toBe('surface-custom');
  });
});
