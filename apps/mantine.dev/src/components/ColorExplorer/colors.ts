import {
  darkColdColors,
  darkTintedColors,
  darkWarmColors,
  DEFAULT_THEME,
  defaultCssVariablesResolver,
  grayColdColors,
  grayWarmColors,
} from '@mantine/core';

const resolved = defaultCssVariablesResolver(DEFAULT_THEME);
const paletteNames = Object.keys(DEFAULT_THEME.colors);
const shadeVariable = new RegExp(
  `^--mantine-color-(?:${[...paletteNames, 'neutral'].join('|')})-\\d+$`
);

function colorVariables(overrides: typeof resolved.light) {
  return Object.fromEntries(
    Object.entries({ ...resolved.variables, ...overrides }).filter(
      ([name]) =>
        name !== '--mantine-color-scheme' &&
        name.startsWith('--mantine-color-') &&
        !name.endsWith('-contrast') &&
        !shadeVariable.test(name)
    )
  );
}

export const variables = {
  light: colorVariables(resolved.light),
  dark: colorVariables(resolved.dark),
};

const presets: Record<string, Record<string, readonly string[]>> = {
  gray: { grayColdColors, grayWarmColors },
  dark: { darkColdColors, darkWarmColors, darkTintedColors },
};

function getPaletteName(variable: string) {
  const palette = paletteNames.find((name) => variable.startsWith(`--mantine-color-${name}-`));
  if (palette) {
    return palette;
  }

  return (
    paletteNames.find((name) =>
      [variables.light[variable], variables.dark[variable]].every((value) =>
        value?.startsWith(`var(--mantine-color-${name}-`)
      )
    ) ?? 'neutral'
  );
}

const variablesByPalette = Object.groupBy(Object.keys(variables.light).sort(), getPaletteName);

const groupNames = [
  'filled',
  'light',
  'outline',
  'subtle',
  'default',
  'surface',
  'border',
  'other',
];

function getGroups(palette: string) {
  const groups = Object.groupBy(variablesByPalette[palette] ?? [], (name) => {
    const suffix = name.replace('--mantine-color-', '').replace(new RegExp(`^${palette}-`), '');
    const group = suffix.split('-')[0];
    return groupNames.includes(group) ? group : 'other';
  });

  return groupNames.flatMap((name) => (groups[name] ? [{ name, variables: groups[name] }] : []));
}

export const palettes = ['neutral', ...paletteNames].map((name) => ({
  name,
  shades:
    name === 'neutral'
      ? Array.from({ length: 10 }, (_, index) => `var(--mantine-color-neutral-${index})`)
      : DEFAULT_THEME.colors[name],
  presets: Object.entries(presets[name] ?? {}),
  groups: getGroups(name),
}));
