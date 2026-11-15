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
import { neutralColors } from './neutral-colors';

describe('@mantine/core/neutral-colors', () => {
  const theme = mergeMantineTheme(DEFAULT_THEME, { primaryColor: 'neutral' });

  it.each([defaultCssVariablesResolver, v9CssVariablesResolver, v8CssVariablesResolver])(
    'resolves neutral primary colors and distinct hover/light variants in both schemes',
    (resolver) => {
      const result = resolver(theme);
      expect(result.light['--mantine-color-neutral-contrast']).toBe('var(--mantine-color-white)');
      expect(result.dark['--mantine-color-neutral-contrast']).toBe('var(--mantine-color-black)');
      expect(result.variables['--mantine-primary-color-6']).toBe(
        'var(--mantine-color-neutral-palette-6)'
      );
      expect(result.variables['--mantine-color-neutral-palette-6']).toBe(
        'var(--mantine-color-bright)'
      );
      expect(result.light['--mantine-color-anchor']).toBe('var(--mantine-color-neutral-palette-6)');
      expect(result.dark['--mantine-color-anchor']).toBe('var(--mantine-color-neutral-palette-4)');

      for (const scheme of ['light', 'dark'] as const) {
        const variables = result[scheme];
        expect(variables['--mantine-primary-color-contrast']).toBe(
          'var(--mantine-color-neutral-contrast)'
        );
        expect(variables['--mantine-color-neutral-filled']).toBe('var(--mantine-color-bright)');
        expect(variables['--mantine-color-neutral-filled-hover']).not.toBe(
          variables['--mantine-color-neutral-filled']
        );
        expect(variables['--mantine-color-neutral-light']).not.toBe(
          variables['--mantine-color-neutral-light-color']
        );
        expect(variables['--mantine-color-neutral-light-hover']).not.toBe(
          variables['--mantine-color-neutral-light']
        );
      }
    }
  );

  it.each(['neutral', 'neutral.0', 'neutral.6', 'neutral.9'])(
    'keeps %s scheme-aware, including explicit shades',
    (color) => {
      expect(getContrastColor({ color, theme })).toBe('var(--mantine-color-neutral-contrast)');
      expect(parseThemeColor({ color, theme, colorScheme: 'light' }).isLight).toBe(false);
      expect(parseThemeColor({ color, theme, colorScheme: 'dark' }).isLight).toBe(true);
      expect(defaultVariantColorsResolver({ color, theme, variant: 'filled' }).hover).toBe(
        'var(--mantine-color-neutral-filled-hover)'
      );
      expect(defaultVariantColorsResolver({ color, theme, variant: 'light' }).background).toBe(
        'var(--mantine-color-neutral-light)'
      );
      expect(defaultVariantColorsResolver({ color, theme, variant: 'white' }).color).toBe(
        'var(--mantine-color-black)'
      );
    }
  );

  it('honors autoContrast opt-out', () => {
    expect(getContrastColor({ color: 'neutral', theme, autoContrast: false })).toBe(
      'var(--mantine-color-white)'
    );
    const result = defaultCssVariablesResolver(mergeMantineTheme(theme, { autoContrast: false }));
    expect(result.dark['--mantine-primary-color-contrast']).toBe('var(--mantine-color-white)');
  });

  it('supports palette aliases and virtual colors backed by neutral', () => {
    const aliased = mergeMantineTheme(theme, {
      colors: {
        monochrome: neutralColors,
        virtual: virtualColor({ name: 'virtual', light: 'neutral', dark: 'neutral' }),
      },
    });
    const result = defaultCssVariablesResolver(aliased);
    expect(result.dark['--mantine-color-monochrome-contrast']).toBe('var(--mantine-color-black)');
    expect(result.dark['--mantine-color-virtual-6']).toBe('var(--mantine-color-bright)');
    expect(result.dark['--mantine-color-virtual-contrast']).toBe(
      'var(--mantine-color-neutral-contrast)'
    );
  });

  it('lets consumers override the neutral palette with ordinary colors', () => {
    const custom = mergeMantineTheme(theme, { colors: { neutral: colorsTuple('#ff0000') } });
    expect(defaultCssVariablesResolver(custom).light['--mantine-color-neutral-filled']).toBe(
      'var(--mantine-color-neutral-palette-6)'
    );
    expect(
      defaultVariantColorsResolver({ color: 'neutral.3', theme: custom, variant: 'light' })
        .background
    ).toBe('#ff0000');
  });

  it.each([defaultCssVariablesResolver, v9CssVariablesResolver, v8CssVariablesResolver])(
    'resolves virtual neutral tuple values and explicit shade backgrounds to palette variables',
    (resolver) => {
      const palette = virtualColor({ name: 'neutral', light: 'blue', dark: 'red' });
      const custom = mergeMantineTheme(theme, { colors: { neutral: palette } });
      const result = resolver(custom);

      palette.forEach((value, index) => {
        expect(value).toBe(`var(--mantine-color-neutral-palette-${index})`);
        expect(result.light[`--mantine-color-neutral-palette-${index}`]).toBe(
          DEFAULT_THEME.colors.blue[index]
        );
        expect(result.dark[`--mantine-color-neutral-palette-${index}`]).toBe(
          DEFAULT_THEME.colors.red[index]
        );
      });

      expect(
        defaultVariantColorsResolver({ color: 'neutral.3', theme: custom, variant: 'light' })
          .background
      ).toBe('var(--mantine-color-neutral-palette-3)');
    }
  );

  it.each([defaultCssVariablesResolver, v9CssVariablesResolver])(
    'preserves the neutral surface scale with built-in, custom and virtual neutral palettes',
    (resolver) => {
      const original = resolver(DEFAULT_THEME);
      for (const palette of [
        neutralColors,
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
          'var(--mantine-color-neutral-palette-6)'
        );
        expect(result.dark['--mantine-color-focus-ring']).toBe(
          'var(--mantine-color-neutral-palette-5)'
        );
      }
    }
  );

  it('resolves explicit neutral shades without using surface scale variables', () => {
    expect(parseThemeColor({ color: 'neutral.0', theme }).variable).toBe(
      '--mantine-color-neutral-palette-0'
    );
    expect(parseThemeColor({ color: 'neutral.6', theme }).variable).toBe(
      '--mantine-color-neutral-palette-6'
    );

    for (const variant of ['outline', 'subtle', 'transparent']) {
      expect(defaultVariantColorsResolver({ color: 'neutral.6', theme, variant }).color).toBe(
        'var(--mantine-color-neutral-palette-6)'
      );
    }
  });
});
