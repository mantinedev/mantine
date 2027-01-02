import { colorsTuple } from './color-functions/colors-tuple/colors-tuple';
import { defaultVariantColorsResolver } from './color-functions/default-variant-colors-resolver/default-variant-colors-resolver';
import { getContrastColor } from './color-functions/get-contrast-color/get-contrast-color';
import { parseThemeColor } from './color-functions/parse-theme-color/parse-theme-color';
import { DEFAULT_THEME } from './default-theme';
import { defaultCssVariablesResolver } from './MantineCssVariables/default-css-variables-resolver';
import { v8CssVariablesResolver } from './MantineCssVariables/v8-css-variables-resolver';
import { v9CssVariablesResolver } from './MantineCssVariables/v9-css-variables-resolver';
import { virtualColor } from './MantineCssVariables/virtual-color/virtual-color';
import { mergeMantineTheme } from './merge-mantine-theme/merge-mantine-theme';
import { monochromeColors } from './monochrome-colors';

describe('@mantine/core/monochrome-colors', () => {
  const theme = mergeMantineTheme(DEFAULT_THEME, { primaryColor: 'monochrome' });

  it.each([defaultCssVariablesResolver, v9CssVariablesResolver, v8CssVariablesResolver])(
    'resolves monochrome primary colors and distinct hover/light variants in both schemes',
    (resolver) => {
      const result = resolver(theme);
      expect(result.light['--mantine-color-monochrome-contrast']).toBe(
        'var(--mantine-color-white)'
      );
      expect(result.dark['--mantine-color-monochrome-contrast']).toBe('var(--mantine-color-black)');
      expect(result.variables['--mantine-primary-color-6']).toBe(
        'var(--mantine-color-monochrome-6)'
      );
      expect(result.variables['--mantine-color-monochrome-6']).toBe('var(--mantine-color-bright)');
      expect(result.light['--mantine-color-anchor']).toBe('var(--mantine-color-monochrome-6)');
      expect(result.dark['--mantine-color-anchor']).toBe('var(--mantine-color-monochrome-4)');

      for (const scheme of ['light', 'dark'] as const) {
        const variables = result[scheme];
        expect(variables['--mantine-primary-color-contrast']).toBe(
          'var(--mantine-color-monochrome-contrast)'
        );
        expect(variables['--mantine-color-monochrome-filled']).toBe('var(--mantine-color-bright)');
        expect(variables['--mantine-color-monochrome-filled-hover']).not.toBe(
          variables['--mantine-color-monochrome-filled']
        );
        expect(variables['--mantine-color-monochrome-light']).not.toBe(
          variables['--mantine-color-monochrome-light-color']
        );
        expect(variables['--mantine-color-monochrome-light-hover']).not.toBe(
          variables['--mantine-color-monochrome-light']
        );
      }
    }
  );

  it.each(['monochrome', 'monochrome.0', 'monochrome.6', 'monochrome.9'])(
    'keeps %s scheme-aware, including explicit shades',
    (color) => {
      expect(getContrastColor({ color, theme })).toBe('var(--mantine-color-monochrome-contrast)');
      expect(parseThemeColor({ color, theme, colorScheme: 'light' }).isLight).toBe(false);
      expect(parseThemeColor({ color, theme, colorScheme: 'dark' }).isLight).toBe(true);
      expect(defaultVariantColorsResolver({ color, theme, variant: 'filled' }).hover).toBe(
        'var(--mantine-color-monochrome-filled-hover)'
      );
      expect(defaultVariantColorsResolver({ color, theme, variant: 'light' }).background).toBe(
        'var(--mantine-color-monochrome-light)'
      );
      expect(defaultVariantColorsResolver({ color, theme, variant: 'white' }).color).toBe(
        'var(--mantine-color-black)'
      );
    }
  );

  it('honors autoContrast opt-out', () => {
    expect(getContrastColor({ color: 'monochrome', theme, autoContrast: false })).toBe(
      'var(--mantine-color-white)'
    );
    const result = defaultCssVariablesResolver(mergeMantineTheme(theme, { autoContrast: false }));
    expect(result.dark['--mantine-primary-color-contrast']).toBe('var(--mantine-color-white)');
  });

  it('supports palette aliases and virtual colors backed by monochrome', () => {
    const aliased = mergeMantineTheme(theme, {
      colors: {
        brand: monochromeColors,
        virtual: virtualColor({ name: 'virtual', light: 'monochrome', dark: 'monochrome' }),
      },
    });
    const result = defaultCssVariablesResolver(aliased);
    expect(result.dark['--mantine-color-brand-contrast']).toBe('var(--mantine-color-black)');
    expect(result.dark['--mantine-color-virtual-6']).toBe('var(--mantine-color-bright)');
    expect(result.dark['--mantine-color-virtual-contrast']).toBe(
      'var(--mantine-color-monochrome-contrast)'
    );
  });

  it('lets consumers override the monochrome palette with ordinary colors', () => {
    const custom = mergeMantineTheme(theme, { colors: { monochrome: colorsTuple('#ff0000') } });
    expect(defaultCssVariablesResolver(custom).light['--mantine-color-monochrome-filled']).toBe(
      'var(--mantine-color-monochrome-6)'
    );
    expect(
      defaultVariantColorsResolver({ color: 'monochrome.3', theme: custom, variant: 'light' })
        .background
    ).toBe('#ff0000');
  });

  it.each([defaultCssVariablesResolver, v9CssVariablesResolver, v8CssVariablesResolver])(
    'resolves virtual monochrome tuple values and explicit shade backgrounds to palette variables',
    (resolver) => {
      const palette = virtualColor({ name: 'monochrome', light: 'blue', dark: 'red' });
      const custom = mergeMantineTheme(theme, { colors: { monochrome: palette } });
      const result = resolver(custom);

      palette.forEach((value, index) => {
        expect(value).toBe(`var(--mantine-color-monochrome-${index})`);
        expect(result.light[`--mantine-color-monochrome-${index}`]).toBe(
          DEFAULT_THEME.colors.blue[index]
        );
        expect(result.dark[`--mantine-color-monochrome-${index}`]).toBe(
          DEFAULT_THEME.colors.red[index]
        );
      });

      expect(
        defaultVariantColorsResolver({ color: 'monochrome.3', theme: custom, variant: 'light' })
          .background
      ).toBe('var(--mantine-color-monochrome-3)');
    }
  );

  it.each([defaultCssVariablesResolver, v9CssVariablesResolver])(
    'preserves the neutral surface scale with built-in, custom and virtual neutral palettes',
    (resolver) => {
      const original = resolver(DEFAULT_THEME);
      for (const palette of [
        monochromeColors,
        DEFAULT_THEME.colors.red,
        virtualColor({ name: 'neutral', light: 'blue', dark: 'red' }),
      ]) {
        const result = resolver(mergeMantineTheme(theme, { colors: { neutral: palette } }));

        for (const scheme of ['light', 'dark'] as const) {
          for (let shade = 0; shade < 10; shade += 1) {
            const variable = `--mantine-color-neutral-${shade}` as const;
            expect(result[scheme][variable]).toBe(original[scheme][variable]);
            expect(result.variables[variable]).toBeUndefined();
          }
        }

        expect(result.light['--mantine-color-focus-ring']).toBe(
          'var(--mantine-color-monochrome-6)'
        );
        expect(result.dark['--mantine-color-focus-ring']).toBe('var(--mantine-color-monochrome-5)');
      }
    }
  );

  it('resolves explicit monochrome shades without using surface scale variables', () => {
    expect(parseThemeColor({ color: 'monochrome.0', theme }).variable).toBe(
      '--mantine-color-monochrome-0'
    );
    expect(parseThemeColor({ color: 'monochrome.6', theme }).variable).toBe(
      '--mantine-color-monochrome-6'
    );

    for (const variant of ['outline', 'subtle', 'transparent']) {
      expect(defaultVariantColorsResolver({ color: 'monochrome.6', theme, variant }).color).toBe(
        'var(--mantine-color-monochrome-6)'
      );
    }
  });
});
