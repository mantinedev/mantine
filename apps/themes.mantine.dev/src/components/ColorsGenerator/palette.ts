import { wcagContrast } from 'culori';
import { type GenerateColorsOptions, generateColorFormats } from '@mantine/colors-generator';
import { DEFAULT_THEME, isLightColor } from '@mantine/core';
import { getVirtualColorNames, toHexColor } from '@/preview';
import type { OutputFormat } from './params';

export interface ShadeInfo {
  index: number;
  value: string;
  hex: string;
  textColor: 'black' | 'white';
  contrast: number | null;
}

export interface Palette {
  baseColorIndex: number;
  colors: string[];
  values: string[];
  shadeInfo: ShadeInfo[];
}

export function buildGeneratorPalette(
  color: string,
  options: GenerateColorsOptions,
  format: OutputFormat
): Palette | null {
  try {
    const { baseColorIndex, colors, formats } = generateColorFormats(color, options);
    const values = formats[format];

    return {
      baseColorIndex,
      colors,
      values,
      shadeInfo: colors.map((shade, index) => {
        const hex = formats.hex[index];
        const textColor = isLightColor(shade, DEFAULT_THEME.luminanceThreshold) ? 'black' : 'white';
        return {
          index,
          value: values[index],
          hex,
          textColor,
          contrast:
            hex.length === 9 && !hex.endsWith('ff')
              ? null
              : Math.round(wcagContrast(hex, textColor) * 10) / 10,
        };
      }),
    };
  } catch {
    return null;
  }
}

export function toHex(color: string) {
  return toHexColor(color) || '#000000';
}

const RESERVED_WORDS = new Set([
  'arguments',
  'await',
  'break',
  'case',
  'catch',
  'class',
  'const',
  'continue',
  'debugger',
  'default',
  'delete',
  'do',
  'else',
  'enum',
  'eval',
  'export',
  'extends',
  'false',
  'finally',
  'for',
  'function',
  'if',
  'implements',
  'import',
  'in',
  'instanceof',
  'interface',
  'let',
  'new',
  'null',
  'package',
  'private',
  'protected',
  'public',
  'return',
  'static',
  'super',
  'switch',
  'this',
  'throw',
  'true',
  'try',
  'typeof',
  'undefined',
  'var',
  'void',
  'while',
  'with',
  'yield',
]);

const TEMPLATE_IDENTIFIERS = new Set([
  'theme',
  'Demo',
  'createTheme',
  'MantineProvider',
  'virtualColor',
  'colorsTuple',
]);

function toIdentifier(name: string) {
  const camelCase = name
    .replace(/-+$/, '')
    .replace(/-+([a-z0-9])/g, (_, char: string) => char.toUpperCase());
  return RESERVED_WORDS.has(camelCase) || TEMPLATE_IDENTIFIERS.has(camelCase)
    ? `${camelCase}Colors`
    : camelCase;
}

function formatTuple(values: string[]) {
  return `colorsTuple([\n${values.map((value) => `  '${value}'`).join(',\n')},\n])`;
}

function formatShade(light: number, dark: number) {
  return light === dark ? String(light) : `{ light: ${light}, dark: ${dark} }`;
}

interface ThemeCodeInput {
  name: string;
  light: Palette;
  dark: Palette | null;
}

export function getColorsJson({ light, dark }: Omit<ThemeCodeInput, 'name'>) {
  return JSON.stringify(dark ? { light: light.values, dark: dark.values } : light.values, null, 2);
}

export function getThemeCode({ name, light, dark }: ThemeCodeInput) {
  const variable = toIdentifier(name);
  const key = /^[a-z][a-z0-9]*$/.test(name) ? name : `'${name}'`;

  if (!dark) {
    return `import { colorsTuple, createTheme, MantineProvider } from '@mantine/core';

const ${variable} = ${formatTuple(light.values)};

const theme = createTheme({
  colors: {
    ${key === variable ? variable : `${key}: ${variable}`},
  },
  primaryColor: '${name}',
  primaryShade: ${light.baseColorIndex},
});

export function Demo() {
  return (
    <MantineProvider theme={theme}>
      {/* Your app here */}
    </MantineProvider>
  );
}`;
  }

  const names = getVirtualColorNames(name);

  return `import { colorsTuple, createTheme, MantineProvider, virtualColor } from '@mantine/core';

const ${variable}Light = ${formatTuple(light.values)};

const ${variable}Dark = ${formatTuple(dark.values)};

const theme = createTheme({
  colors: {
    '${names.light}': ${variable}Light,
    '${names.dark}': ${variable}Dark,
    ${key}: virtualColor({
      name: '${name}',
      light: '${names.light}',
      dark: '${names.dark}',
    }),
  },
  primaryColor: '${name}',
  primaryShade: ${formatShade(light.baseColorIndex, dark.baseColorIndex)},
});

export function Demo() {
  return (
    <MantineProvider theme={theme}>
      {/* Your app here */}
    </MantineProvider>
  );
}`;
}
