import { describe, expect, it } from '@jest/globals';
import {
  DEFAULT_THEME,
  defaultCssVariablesResolver,
  getPrimaryShade,
  type MantineColorShade,
  mergeMantineTheme,
} from '@mantine/core';
import {
  cssVariablesResolver as clayAndWheelResolver,
  theme as clayAndWheelTheme,
} from './clay-and-wheel/theme';
import { cssVariablesResolver as clerkResolver, theme as clerkTheme } from './clerk/theme';
import { cssVariablesResolver as fernhillResolver, theme as fernhillTheme } from './fernhill/theme';
import {
  cssVariablesResolver as fieldworkResolver,
  theme as fieldworkTheme,
} from './fieldwork/theme';
import { cssVariablesResolver as halcyonResolver, theme as halcyonTheme } from './halcyon/theme';
import { cssVariablesResolver as kestrelResolver, theme as kestrelTheme } from './kestrel/theme';
import {
  cssVariablesResolver as nightShiftResolver,
  theme as nightShiftTheme,
} from './night-shift/theme';
import {
  cssVariablesResolver as pianoLessonsResolver,
  theme as pianoLessonsTheme,
} from './piano-lessons/theme';
import {
  cssVariablesResolver as saltwaterResolver,
  theme as saltwaterTheme,
} from './saltwater/theme';
import {
  cssVariablesResolver as secondHomeResolver,
  theme as secondHomeTheme,
} from './second-home/theme';
import { cssVariablesResolver as slateResolver, theme as slateTheme } from './slate/theme';
import { cssVariablesResolver as ternResolver, theme as ternTheme } from './tern/theme';
import {
  cssVariablesResolver as tidewrackResolver,
  theme as tidewrackTheme,
} from './tidewrack/theme';
import {
  cssVariablesResolver as unionCanalResolver,
  theme as unionCanalTheme,
} from './union-canal/theme';

const presets = [
  { name: 'Clerk', theme: clerkTheme, resolver: clerkResolver },
  { name: 'Fernhill', theme: fernhillTheme, resolver: fernhillResolver },
  { name: 'Fieldwork', theme: fieldworkTheme, resolver: fieldworkResolver },
  { name: 'Halcyon', theme: halcyonTheme, resolver: halcyonResolver },
  { name: 'Night Shift', theme: nightShiftTheme, resolver: nightShiftResolver },
  { name: 'Piano Lessons', theme: pianoLessonsTheme, resolver: pianoLessonsResolver },
  { name: 'Saltwater', theme: saltwaterTheme, resolver: saltwaterResolver },
  { name: 'Second Home', theme: secondHomeTheme, resolver: secondHomeResolver },
  { name: 'Union Canal', theme: unionCanalTheme, resolver: unionCanalResolver },
];

function darkContrast(
  preset: (typeof presets)[number],
  dark: MantineColorShade,
  primaryColor?: string
) {
  const theme = mergeMantineTheme(mergeMantineTheme(DEFAULT_THEME, preset.theme), {
    primaryColor: primaryColor ?? preset.theme.primaryColor,
    primaryShade: { light: 6, dark },
  });

  return preset.resolver(theme).dark['--mantine-primary-color-contrast'];
}

function darkHover(preset: (typeof presets)[number], dark: MantineColorShade) {
  const theme = mergeMantineTheme(mergeMantineTheme(DEFAULT_THEME, preset.theme), {
    primaryShade: { light: 6, dark },
  });
  const defaults = defaultCssVariablesResolver(theme).dark;
  const actual = preset.resolver(theme).dark;
  const brandHover = `--mantine-color-${theme.primaryColor}-filled-hover` as const;

  return {
    brand: actual[brandHover] === defaults[brandHover],
    primary:
      actual['--mantine-primary-color-filled-hover'] ===
      defaults['--mantine-primary-color-filled-hover'],
  };
}

describe('preset primary contrast', () => {
  it('uses the intended dark shades for Fernhill and Tidewrack', () => {
    expect(getPrimaryShade(mergeMantineTheme(DEFAULT_THEME, fernhillTheme), 'dark')).toBe(4);
    expect(getPrimaryShade(mergeMantineTheme(DEFAULT_THEME, tidewrackTheme), 'dark')).toBe(8);
  });

  it('uses shade 7 for Second Home in the light scheme', () => {
    expect(getPrimaryShade(mergeMantineTheme(DEFAULT_THEME, secondHomeTheme), 'light')).toBe(7);
  });

  it('matches the selected Slate channel contrast to filled buttons', () => {
    const resolvedTheme = mergeMantineTheme(DEFAULT_THEME, slateTheme);
    const resolved = slateResolver(resolvedTheme).dark;

    expect(resolved['--mantine-primary-color-contrast']).toBe('var(--mantine-color-black)');
    expect(resolved['--slate-on-primary']).toBe('var(--mantine-primary-color-contrast)');
  });

  it.each(presets)('$name follows the selected dark shade and primary color', (preset) => {
    expect(darkContrast(preset, 9)).toBe('var(--mantine-color-white)');
    expect(darkContrast(preset, 0)).toBe('var(--mantine-color-black)');
    expect(darkContrast(preset, 9, 'blue')).toBe('var(--mantine-color-white)');
    expect(darkHover(preset, 9)).toEqual({ brand: true, primary: true });
  });

  it('keeps explicit Meadow and Canal colors shade-aware', () => {
    const secondHome = mergeMantineTheme(mergeMantineTheme(DEFAULT_THEME, secondHomeTheme), {
      primaryShade: { light: 6, dark: 9 },
    });
    const unionCanal = mergeMantineTheme(mergeMantineTheme(DEFAULT_THEME, unionCanalTheme), {
      primaryShade: { light: 6, dark: 9 },
    });

    expect(secondHomeResolver(secondHome).dark['--mantine-color-meadow-contrast']).toBe(
      'var(--mantine-color-white)'
    );
    expect(unionCanalResolver(unionCanal).dark['--mantine-color-canal-contrast']).toBe(
      'var(--mantine-color-white)'
    );
  });

  it.each([
    { name: 'Clerk', theme: clerkTheme, resolver: clerkResolver, shade: 4, hover: 'ink.0' },
    {
      name: 'Saltwater',
      theme: saltwaterTheme,
      resolver: saltwaterResolver,
      shade: 5,
      hover: 'saltwater.3',
    },
  ])('$name keeps a readable hover at intermediate shades', ({ theme, resolver, shade, hover }) => {
    const resolvedTheme = mergeMantineTheme(mergeMantineTheme(DEFAULT_THEME, theme), {
      primaryShade: { light: 6, dark: shade as MantineColorShade },
    });
    const brandHover = `--mantine-color-${theme.primaryColor}-filled-hover` as const;

    expect(resolver(resolvedTheme).dark[brandHover]).toBe(
      `var(--mantine-color-${hover.replace('.', '-')})`
    );
  });

  it.each([
    { name: 'Clay and Wheel', theme: clayAndWheelTheme, resolver: clayAndWheelResolver, hover: 4 },
    { name: 'Kestrel', theme: kestrelTheme, resolver: kestrelResolver, hover: 4 },
    { name: 'Slate', theme: slateTheme, resolver: slateResolver, hover: 4 },
    { name: 'Tern', theme: ternTheme, resolver: ternResolver, hover: 3 },
    { name: 'Tidewrack', theme: tidewrackTheme, resolver: tidewrackResolver, hover: 5 },
  ])(
    '$name keeps its dark hover shade for its own primary color only',
    ({ theme, resolver, hover }) => {
      const own = mergeMantineTheme(DEFAULT_THEME, theme);
      const custom = mergeMantineTheme(own, {
        primaryColor: 'blue',
        primaryShade: { light: 6, dark: 7 },
      });

      expect(resolver(own).dark['--mantine-primary-color-filled-hover']).toBe(
        `var(--mantine-primary-color-${hover})`
      );
      expect(resolver(custom).dark['--mantine-primary-color-filled-hover']).toBe(
        defaultCssVariablesResolver(custom).dark['--mantine-primary-color-filled-hover']
      );
    }
  );
});
