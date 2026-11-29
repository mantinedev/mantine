import { parse } from 'culori';
import {
  createLoader,
  createParser,
  createSerializer,
  type inferParserType,
  parseAsFloat,
  parseAsInteger,
  parseAsString,
  parseAsStringLiteral,
} from 'nuqs';
import {
  type ColorOptions,
  DEFAULT_COLOR_OPTIONS,
  isDefaultColorOptions,
  parseColorOptions,
  serializeColorOptions,
} from './color-options';
import {
  type CustomShadows,
  isShadowColor,
  parseCustomShadows,
  type ShadowColor,
  serializeCustomShadows,
} from './shadows';

const KEY_PATTERN = /^[a-z0-9-]{1,12}$/i;
const COLOR_PATTERN = /^#(?:[0-9a-f]{3}|[0-9a-f]{4}|[0-9a-f]{6}|[0-9a-f]{8})$/i;

export function isHexColor(value: string) {
  return COLOR_PATTERN.test(value);
}

const OKLCH_PATTERN = /^oklch\(\s*(?:0|1|0?\.\d+|1\.0+)\s+(?:0|0?\.\d+)\s+\d{1,3}(?:\.\d+)?\s*\)$/i;
const ALPHA_COLOR_PATTERN = /^(?:oklch\(|color\(srgb |hsl\()[\de.%+\s-]+\/[\de.%+\s-]+\)$/i;

export function isBaseColor(value: string) {
  return (
    isHexColor(value) ||
    OKLCH_PATTERN.test(value) ||
    (ALPHA_COLOR_PATTERN.test(value) && parse(value) !== undefined)
  );
}

type NumberRecord<K extends string> = string extends K
  ? Record<string, number>
  : Partial<Record<K, number>>;

export function createNumberRecordParser<K extends string = string>(keys?: readonly K[]) {
  return createParser<NumberRecord<K>>({
    parse: (query) => {
      const entries = query.split(',').flatMap((item) => {
        const [key = '', raw = ''] = item.split(':');
        const value = Number(raw);
        return KEY_PATTERN.test(key) &&
          (!keys || keys.includes(key as K)) &&
          raw.trim() !== '' &&
          Number.isFinite(value)
          ? [[key, value] as const]
          : [];
      });
      return entries.length > 0 ? (Object.fromEntries(entries) as NumberRecord<K>) : null;
    },
    serialize: (value) =>
      Object.entries(value)
        .map(([key, item]) => `${key}:${Math.round((item as number) * 100) / 100}`)
        .join(','),
    eq: (a, b) => JSON.stringify(a) === JSON.stringify(b),
  });
}

const parseAsNumberRecord = createNumberRecordParser();

const parseAsHexColor = createParser<string>({
  parse: (query) => (isHexColor(query) ? query : null),
  serialize: (value) => value,
});

const COLOR_NAME_PATTERN = /^[a-z][a-z0-9-]{0,31}$/;

export function isColorName(value: string) {
  return COLOR_NAME_PATTERN.test(value);
}

export function getVirtualColorNames(name: string) {
  return { light: `${name}-light`, dark: `${name}-dark` };
}

export function isVirtualBackingName(name: string) {
  const suffixes = getVirtualColorNames('');
  return name.endsWith(suffixes.light) || name.endsWith(suffixes.dark);
}

export interface CustomColor {
  name: string;
  value: string;
  light?: ColorOptions;
  dark?: ColorOptions;
  darkValue?: string;
}

const parseAsCustomColors = createParser<CustomColor[]>({
  parse: (query) => {
    const names = new Set<string>();
    const colors = query.split(',').flatMap((item) => {
      const [name, value, light, dark, darkValue] = item.split(':');
      if (
        !isColorName(name) ||
        isVirtualBackingName(name) ||
        !value ||
        !isBaseColor(value) ||
        names.has(name) ||
        (darkValue !== undefined && (!dark || !isBaseColor(darkValue)))
      ) {
        return [];
      }
      const lightOptions = light === undefined ? null : parseColorOptions(light);
      const darkOptions = dark === undefined ? null : parseColorOptions(dark);
      if ((light !== undefined && !lightOptions) || (dark !== undefined && !darkOptions)) {
        return [];
      }
      names.add(name);
      return [
        {
          name,
          value,
          ...(lightOptions && !isDefaultColorOptions(lightOptions) && { light: lightOptions }),
          ...(darkOptions && { dark: darkOptions }),
          ...(darkOptions && darkValue && darkValue !== value && { darkValue }),
        },
      ];
    });
    return colors.length > 0 ? colors : null;
  },
  serialize: (value) =>
    value
      .map((color) => {
        const parts = [color.name, color.value];
        if (color.light || color.dark) {
          parts.push(serializeColorOptions(color.light ?? DEFAULT_COLOR_OPTIONS));
        }
        if (color.dark) {
          parts.push(serializeColorOptions(color.dark));
        }
        if (color.dark && color.darkValue) {
          parts.push(color.darkValue);
        }
        return parts.join(':');
      })
      .join(','),
  eq: (a, b) => JSON.stringify(a) === JSON.stringify(b),
});

export interface CustomNeutral {
  name: string;
  shades: string[];
}

const parseAsRampList = createParser<CustomNeutral[]>({
  parse: (query) => {
    const ramps = query.split('~').map((item) => {
      const separator = item.indexOf(':');
      return { name: item.slice(0, separator), shades: item.slice(separator + 1).split(',') };
    });
    return ramps.length > 0 &&
      ramps.every(
        (ramp) =>
          isColorName(ramp.name) && ramp.shades.length === 10 && ramp.shades.every(isHexColor)
      )
      ? ramps
      : null;
  },
  serialize: (value) => value.map((ramp) => `${ramp.name}:${ramp.shades.join(',')}`).join('~'),
  eq: (a, b) => JSON.stringify(a) === JSON.stringify(b),
});

const parseAsShadowColor = createParser<ShadowColor>({
  parse: (query) => (isShadowColor(query) ? query : null),
  serialize: (value) => value,
});

const parseAsCustomShadows = createParser<CustomShadows>({
  parse: parseCustomShadows,
  serialize: serializeCustomShadows,
  eq: (a, b) => JSON.stringify(a) === JSON.stringify(b),
});

export const HEADING_WRAPS = ['wrap', 'nowrap', 'balance', 'pretty', 'stable'] as const;

export const themeParsers = {
  primaryColor: parseAsString,
  customColors: parseAsCustomColors,
  grayNeutral: parseAsString,
  grayCustom: parseAsRampList,
  darkNeutral: parseAsString,
  darkCustom: parseAsRampList,
  primaryShadeLight: parseAsInteger,
  primaryShadeDark: parseAsInteger,
  white: parseAsHexColor,
  black: parseAsHexColor,

  font: parseAsString,
  monoFont: parseAsString,
  fontWeightRegular: parseAsInteger,
  fontWeightMedium: parseAsInteger,
  fontWeightBold: parseAsInteger,
  headingsFont: parseAsString,
  headingsWeight: parseAsInteger,
  headingsWrap: parseAsStringLiteral(HEADING_WRAPS),

  spacing: parseAsInteger.withDefault(100),
  spacingValues: parseAsNumberRecord,
  radius: parseAsInteger.withDefault(100),
  radiusValues: parseAsNumberRecord,
  fontSizes: parseAsInteger.withDefault(100),
  fontSizesValues: parseAsNumberRecord,
  lineHeights: parseAsInteger.withDefault(100),
  lineHeightsValues: parseAsNumberRecord,
  headingSizes: parseAsInteger.withDefault(100),
  headingSizesValues: parseAsNumberRecord,
  headingLineHeights: parseAsInteger.withDefault(100),
  headingLineHeightsValues: parseAsNumberRecord,
  defaultRadius: parseAsString,
  shadowStrength: parseAsInteger,
  shadowSize: parseAsInteger,
  shadowDistance: parseAsInteger,
  shadowColor: parseAsShadowColor,
  shadowOffset: parseAsInteger,
  shadowSpread: parseAsInteger,
  shadowLayers: parseAsInteger,
  shadowValues: parseAsCustomShadows,

  disabledOpacity: parseAsFloat,
};

export const themeUrlKeys = {
  primaryColor: 'primary',
  customColors: 'colors',
  grayNeutral: 'gray',
  grayCustom: 'gray-custom',
  darkNeutral: 'dark',
  darkCustom: 'dark-custom',
  primaryShadeLight: 'shade-light',
  primaryShadeDark: 'shade-dark',
  white: 'white',
  black: 'black',
  font: 'font',
  monoFont: 'mono-font',
  fontWeightRegular: 'weight-regular',
  fontWeightMedium: 'weight-medium',
  fontWeightBold: 'weight-bold',
  headingsFont: 'headings-font',
  headingsWeight: 'headings-weight',
  headingsWrap: 'headings-wrap',
  spacing: 'spacing',
  spacingValues: 'spacing-values',
  radius: 'radius',
  radiusValues: 'radius-values',
  fontSizes: 'font-size',
  fontSizesValues: 'font-sizes',
  lineHeights: 'line-height',
  lineHeightsValues: 'line-heights',
  headingSizes: 'heading-size',
  headingSizesValues: 'heading-sizes',
  headingLineHeights: 'heading-line-height',
  headingLineHeightsValues: 'heading-line-heights',
  defaultRadius: 'default-radius',
  shadowStrength: 'shadow-strength',
  shadowSize: 'shadow-size',
  shadowDistance: 'shadow-distance',
  shadowColor: 'shadow-color',
  shadowOffset: 'shadow-offset',
  shadowSpread: 'shadow-spread',
  shadowLayers: 'shadow-layers',
  shadowValues: 'shadow-values',
  disabledOpacity: 'disabled-opacity',
};

export type ThemeOverrides = inferParserType<typeof themeParsers>;

export const DEFAULT_OVERRIDES = Object.fromEntries(
  Object.entries(themeParsers).map(([key, parser]) => [
    key,
    'defaultValue' in parser ? parser.defaultValue : null,
  ])
) as ThemeOverrides;

export const serializeThemeParams = createSerializer(themeParsers, { urlKeys: themeUrlKeys });

export const loadThemeParams = createLoader(themeParsers, { urlKeys: themeUrlKeys });

export function getPresetUrl(presetId: string, overrides: ThemeOverrides) {
  return serializeThemeParams(`/${presetId}/`, overrides);
}
