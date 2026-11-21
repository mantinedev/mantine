import { DEFAULT_THEME } from '../default-theme';
import {
  INVALID_PRIMARY_COLOR_ERROR,
  INVALID_PRIMARY_SHADE_ERROR,
  mergeMantineTheme,
} from './merge-mantine-theme';

describe('@mantine/core/merge-mantine-theme', () => {
  it('merges own properties of a class instance theme override', () => {
    class ThemeOverride {
      primaryColor = 'red';
    }

    expect(mergeMantineTheme(DEFAULT_THEME, new ThemeOverride()).primaryColor).toBe('red');
  });

  it('preserves DOM elements when merging an inherited theme', () => {
    const boundary = document.createElement('div');
    const parent = mergeMantineTheme(DEFAULT_THEME, {
      components: {
        Combobox: { defaultProps: { middlewares: { size: { boundary: 'clippingAncestors' } } } },
      },
    });
    const result = mergeMantineTheme(parent, {
      components: { Combobox: { defaultProps: { middlewares: { size: { boundary } } } } },
    });

    expect(result.components.Combobox.defaultProps.middlewares.size.boundary).toBe(boundary);
    expect(parent.components.Combobox.defaultProps.middlewares.size.boundary).toBe(
      'clippingAncestors'
    );
    expect(DEFAULT_THEME.components.Combobox).toBeUndefined();
  });

  it('throws error when theme.primaryColor is invalid', () => {
    expect(() => mergeMantineTheme({ ...DEFAULT_THEME, primaryColor: 'unknown' })).toThrow(
      INVALID_PRIMARY_COLOR_ERROR
    );

    expect(() => mergeMantineTheme(DEFAULT_THEME, { primaryColor: 'unknown' })).toThrow(
      INVALID_PRIMARY_COLOR_ERROR
    );
  });

  it('throws error when theme.primaryShade is invalid', () => {
    expect(() => mergeMantineTheme({ ...DEFAULT_THEME, primaryShade: 10 as any })).toThrow(
      INVALID_PRIMARY_SHADE_ERROR
    );

    expect(() =>
      mergeMantineTheme({ ...DEFAULT_THEME, primaryShade: { light: 0, dark: 10 as any } })
    ).toThrow(INVALID_PRIMARY_SHADE_ERROR);

    expect(() =>
      mergeMantineTheme({ ...DEFAULT_THEME, primaryShade: { light: 10 as any, dark: 0 } })
    ).toThrow(INVALID_PRIMARY_SHADE_ERROR);

    expect(() => mergeMantineTheme(DEFAULT_THEME, { primaryShade: 10 as any })).toThrow(
      INVALID_PRIMARY_SHADE_ERROR
    );

    expect(() =>
      mergeMantineTheme(DEFAULT_THEME, { primaryShade: { light: 0, dark: 10 as any } })
    ).toThrow(INVALID_PRIMARY_SHADE_ERROR);

    expect(() =>
      mergeMantineTheme(DEFAULT_THEME, { primaryShade: { light: 10 as any, dark: 0 } })
    ).toThrow(INVALID_PRIMARY_SHADE_ERROR);
  });

  it('merges theme and override correctly', () => {
    expect(
      mergeMantineTheme(DEFAULT_THEME, {
        primaryShade: 9,
        radius: {
          md: 'test-radius',
        },
        headings: {
          fontFamily: 'test-font-family',
          sizes: {
            h1: { fontSize: 'test-font-size' },
          },
        },
      })
    ).toStrictEqual({
      ...DEFAULT_THEME,
      primaryShade: 9,
      radius: {
        ...DEFAULT_THEME.radius,
        md: 'test-radius',
      },
      headings: {
        ...DEFAULT_THEME.headings,
        fontFamily: 'test-font-family',
        sizes: {
          ...DEFAULT_THEME.headings.sizes,
          h1: {
            ...DEFAULT_THEME.headings.sizes.h1,
            fontSize: 'test-font-size',
          },
        },
      },
    });
  });

  it('assigns fontFamily to headings.fontFamily if it is not defined', () => {
    expect(
      mergeMantineTheme(DEFAULT_THEME, {
        fontFamily: 'test-font-family',
      })
    ).toStrictEqual({
      ...DEFAULT_THEME,
      fontFamily: 'test-font-family',
      headings: {
        ...DEFAULT_THEME.headings,
        fontFamily: 'test-font-family',
      },
    });
  });

  it('merges theme and override correctly when override is undefined', () => {
    expect(mergeMantineTheme(DEFAULT_THEME, undefined)).toBe(DEFAULT_THEME);
  });

  it('does not mutate currentTheme.headings when only fontFamily is overridden', () => {
    const originalFontFamily = DEFAULT_THEME.headings.fontFamily;
    const originalHeadings = DEFAULT_THEME.headings;

    mergeMantineTheme(DEFAULT_THEME, { fontFamily: 'mutation-canary' });

    expect(DEFAULT_THEME.headings.fontFamily).toBe(originalFontFamily);
    expect(DEFAULT_THEME.headings).toBe(originalHeadings);
  });

  it('does not leak fontFamily across successive merges', () => {
    const originalFontFamily = DEFAULT_THEME.headings.fontFamily;

    mergeMantineTheme(DEFAULT_THEME, { fontFamily: 'first-tenant-font' });
    const subsequent = mergeMantineTheme(DEFAULT_THEME, { defaultRadius: 'sm' });

    expect(subsequent.headings.fontFamily).toBe(originalFontFamily);
    expect(subsequent.headings.fontFamily).not.toBe('first-tenant-font');
  });

  it('merges overlayStack object override over boolean default', () => {
    expect(
      mergeMantineTheme(DEFAULT_THEME, { overlayStack: { maxDepth: 3 } }).overlayStack
    ).toStrictEqual({ maxDepth: 3 });
    expect(mergeMantineTheme(DEFAULT_THEME, { overlayStack: true }).overlayStack).toBe(true);
    expect(
      mergeMantineTheme(
        { ...DEFAULT_THEME, overlayStack: { maxDepth: 3 } },
        { overlayStack: false }
      ).overlayStack
    ).toBe(false);
  });
});
