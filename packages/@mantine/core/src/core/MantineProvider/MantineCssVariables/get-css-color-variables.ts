import { alpha, getContrastColor, getPrimaryShade } from '../color-functions';
import { getColorShadeName } from '../get-color-shade-name';
import { monochromeColors } from '../monochrome-colors';
import { MantineColor, MantineTheme } from '../theme.types';
import { getMonochromeColorVariables } from './get-monochrome-color-variables';

interface GetColorVariablesInput {
  theme: MantineTheme;
  color: MantineColor;
  colorScheme: 'light' | 'dark';
  name?: string;
  withColorValues?: boolean;
}

export function getCSSColorVariables({
  theme,
  color,
  colorScheme,
  name = color,
  withColorValues = true,
}: GetColorVariablesInput) {
  const shadeName = getColorShadeName(name);

  if (!theme.colors[color]) {
    return {};
  }

  if (theme.colors[color] === monochromeColors) {
    return {
      ...(withColorValues &&
        Object.fromEntries(
          monochromeColors.map((shade, index) => [`--mantine-color-${shadeName}-${index}`, shade])
        )),
      ...getMonochromeColorVariables(name, colorScheme),
    };
  }

  if (colorScheme === 'light') {
    const primaryShade = getPrimaryShade(theme, 'light');

    const dynamicVariables = {
      [`--mantine-color-${name}-contrast`]: getContrastColor({
        color: `${color}.${primaryShade}`,
        theme,
        autoContrast: true,
      }),
      [`--mantine-color-${name}-text`]: `var(--mantine-color-${name}-filled)`,
      [`--mantine-color-${name}-filled`]: `var(--mantine-color-${shadeName}-${primaryShade})`,
      [`--mantine-color-${name}-filled-hover`]: `var(--mantine-color-${shadeName}-${
        primaryShade === 9 ? 8 : primaryShade + 1
      })`,
      [`--mantine-color-${name}-light`]: `var(--mantine-color-${shadeName}-1)`,
      [`--mantine-color-${name}-light-hover`]: `color-mix(in srgb, var(--mantine-color-${shadeName}-1), var(--mantine-color-${shadeName}-2) 50%)`,
      [`--mantine-color-${name}-light-color`]: `var(--mantine-color-${shadeName}-9)`,
      [`--mantine-color-${name}-subtle-hover`]: `color-mix(in srgb, var(--mantine-color-${name}-light-hover) 50%, transparent)`,
      [`--mantine-color-${name}-subtle-color`]: `var(--mantine-color-${shadeName}-8)`,
      [`--mantine-color-${name}-outline`]: `var(--mantine-color-${shadeName}-${primaryShade})`,
      [`--mantine-color-${name}-outline-hover`]: alpha(theme.colors[color][primaryShade], 0.05),
    };

    if (!withColorValues) {
      return dynamicVariables;
    }

    return {
      [`--mantine-color-${shadeName}-0`]: theme.colors[color][0],
      [`--mantine-color-${shadeName}-1`]: theme.colors[color][1],
      [`--mantine-color-${shadeName}-2`]: theme.colors[color][2],
      [`--mantine-color-${shadeName}-3`]: theme.colors[color][3],
      [`--mantine-color-${shadeName}-4`]: theme.colors[color][4],
      [`--mantine-color-${shadeName}-5`]: theme.colors[color][5],
      [`--mantine-color-${shadeName}-6`]: theme.colors[color][6],
      [`--mantine-color-${shadeName}-7`]: theme.colors[color][7],
      [`--mantine-color-${shadeName}-8`]: theme.colors[color][8],
      [`--mantine-color-${shadeName}-9`]: theme.colors[color][9],
      ...dynamicVariables,
    };
  }

  const primaryShade = getPrimaryShade(theme, 'dark');
  const dynamicVariables = {
    [`--mantine-color-${name}-contrast`]: getContrastColor({
      color: `${color}.${primaryShade}`,
      theme,
      autoContrast: true,
    }),
    [`--mantine-color-${name}-text`]: `var(--mantine-color-${shadeName}-4)`,
    [`--mantine-color-${name}-filled`]: `var(--mantine-color-${shadeName}-${primaryShade})`,
    [`--mantine-color-${name}-filled-hover`]: `var(--mantine-color-${shadeName}-${
      primaryShade === 9 ? 8 : primaryShade + 1
    })`,
    [`--mantine-color-${name}-light`]: `color-mix(in srgb, var(--mantine-color-${shadeName}-8), var(--mantine-color-body) 64%)`,
    [`--mantine-color-${name}-light-hover`]: `color-mix(in srgb, var(--mantine-color-${shadeName}-8), var(--mantine-color-body) 57%)`,
    [`--mantine-color-${name}-light-color`]: `var(--mantine-color-${shadeName}-1)`,
    [`--mantine-color-${name}-subtle-hover`]: `color-mix(in srgb, var(--mantine-color-${name}-light-hover) 50%, transparent)`,
    [`--mantine-color-${name}-subtle-color`]: `var(--mantine-color-${shadeName}-4)`,
    [`--mantine-color-${name}-outline`]: `var(--mantine-color-${shadeName}-${Math.max(primaryShade - 4, 0)})`,
    [`--mantine-color-${name}-outline-hover`]: alpha(
      theme.colors[color][Math.max(primaryShade - 4, 0)],
      0.05
    ),
  };

  if (!withColorValues) {
    return dynamicVariables;
  }

  return {
    [`--mantine-color-${shadeName}-0`]: theme.colors[color][0],
    [`--mantine-color-${shadeName}-1`]: theme.colors[color][1],
    [`--mantine-color-${shadeName}-2`]: theme.colors[color][2],
    [`--mantine-color-${shadeName}-3`]: theme.colors[color][3],
    [`--mantine-color-${shadeName}-4`]: theme.colors[color][4],
    [`--mantine-color-${shadeName}-5`]: theme.colors[color][5],
    [`--mantine-color-${shadeName}-6`]: theme.colors[color][6],
    [`--mantine-color-${shadeName}-7`]: theme.colors[color][7],
    [`--mantine-color-${shadeName}-8`]: theme.colors[color][8],
    [`--mantine-color-${shadeName}-9`]: theme.colors[color][9],
    ...dynamicVariables,
  };
}
