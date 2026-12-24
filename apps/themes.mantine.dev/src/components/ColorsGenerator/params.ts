import { useCallback, useMemo } from 'react';
import { parse } from 'culori';
import {
  createParser,
  type inferParserType,
  parseAsBoolean,
  parseAsInteger,
  parseAsStringLiteral,
  throttle,
  useQueryStates,
} from 'nuqs';
import { upperFirst } from '@mantine/hooks';
import {
  COLOR_OPTION_KEYS,
  type ColorOptions,
  type CustomColor,
  DEFAULT_COLOR,
  DEFAULT_COLOR_OPTIONS,
  isColorName,
  isDefaultColorOptions,
  isVirtualBackingName,
  normalizeColorOptions,
  toBaseColor,
} from '@/preview';

export const OUTPUT_FORMATS = ['oklch', 'hex', 'rgb', 'hsl'] as const;
export type OutputFormat = (typeof OUTPUT_FORMATS)[number];

export const DEFAULT_NAME = 'brand';

const HEX_PATTERN = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i;

export function isValidColor(value: string) {
  return value.trim() !== '' && parse(value) !== undefined;
}

export function normalizeHexInput(value: string) {
  const trimmed = value.trim();
  return HEX_PATTERN.test(trimmed) ? `#${trimmed.replace('#', '')}`.toLowerCase() : trimmed;
}

const parseAsColor = createParser<string>({
  parse: (query) => {
    const value = normalizeHexInput(query);
    return isValidColor(value) ? value : null;
  },
  serialize: (value) => (HEX_PATTERN.test(value) ? value.replace('#', '') : value),
});

const parseAsColorName = createParser<string>({
  parse: (query) => (isColorName(query) && !isVirtualBackingName(query) ? query : null),
  serialize: (value) => value,
});

export type Scheme = 'light' | 'dark';

export interface GeneratorState {
  color: string;
  darkColor: string | null;
  name: string | null;
  format: OutputFormat;
  virtual: boolean;
  light: ColorOptions;
  dark: ColorOptions;
}

export const DEFAULT_GENERATOR_STATE: GeneratorState = {
  color: DEFAULT_COLOR,
  darkColor: null,
  name: null,
  format: 'oklch',
  virtual: false,
  light: DEFAULT_COLOR_OPTIONS,
  dark: DEFAULT_COLOR_OPTIONS,
};

export type GeneratorResult = Omit<CustomColor, 'name'>;

export function toGeneratorResult(state: GeneratorState): GeneratorResult | null {
  const value = toBaseColor(state.color);
  if (!value) {
    return null;
  }

  const darkValue = state.virtual && state.darkColor ? toBaseColor(state.darkColor) : null;

  return {
    value,
    ...(!isDefaultColorOptions(state.light) && { light: state.light }),
    ...(state.virtual && { dark: state.dark }),
    ...(darkValue && darkValue !== value && { darkValue }),
  };
}

const generatorParsers = {
  color: parseAsColor.withDefault(DEFAULT_COLOR),
  darkColor: parseAsColor,
  name: parseAsColorName,
  format: parseAsStringLiteral(OUTPUT_FORMATS).withDefault('oklch'),
  virtual: parseAsBoolean.withDefault(false),

  shade: parseAsInteger,
  lightest: parseAsInteger.withDefault(DEFAULT_COLOR_OPTIONS.lightest),
  darkest: parseAsInteger.withDefault(DEFAULT_COLOR_OPTIONS.darkest),
  lightChroma: parseAsInteger.withDefault(DEFAULT_COLOR_OPTIONS.lightChroma),
  darkChroma: parseAsInteger.withDefault(DEFAULT_COLOR_OPTIONS.darkChroma),
  hueShift: parseAsInteger.withDefault(DEFAULT_COLOR_OPTIONS.hueShift),

  darkShade: parseAsInteger,
  darkLightest: parseAsInteger.withDefault(DEFAULT_COLOR_OPTIONS.lightest),
  darkDarkest: parseAsInteger.withDefault(DEFAULT_COLOR_OPTIONS.darkest),
  darkLightChroma: parseAsInteger.withDefault(DEFAULT_COLOR_OPTIONS.lightChroma),
  darkDarkChroma: parseAsInteger.withDefault(DEFAULT_COLOR_OPTIONS.darkChroma),
  darkHueShift: parseAsInteger.withDefault(DEFAULT_COLOR_OPTIONS.hueShift),
};

const generatorUrlKeys = {
  virtual: 'dark',
  darkColor: 'dark-color',
  lightChroma: 'light-chroma',
  darkChroma: 'dark-chroma',
  hueShift: 'hue-shift',
  darkShade: 'dark-shade',
  darkLightest: 'dark-lightest',
  darkDarkest: 'dark-darkest',
  darkLightChroma: 'dark-light-chroma',
  darkDarkChroma: 'dark-dark-chroma',
  darkHueShift: 'dark-hue-shift',
};

type GeneratorParams = inferParserType<typeof generatorParsers>;

function schemeKey(scheme: Scheme, key: (typeof COLOR_OPTION_KEYS)[number]) {
  return (scheme === 'light' ? key : `dark${upperFirst(key)}`) as keyof GeneratorParams;
}

function readScheme(params: GeneratorParams, scheme: Scheme): ColorOptions {
  return normalizeColorOptions(
    Object.fromEntries(
      COLOR_OPTION_KEYS.map((key) => [key, params[schemeKey(scheme, key)] as number | null])
    )
  );
}

function writeScheme(scheme: Scheme, options: ColorOptions) {
  return Object.fromEntries(
    COLOR_OPTION_KEYS.map((key) => [schemeKey(scheme, key), options[key]])
  ) as Partial<GeneratorParams>;
}

export function useGeneratorParams() {
  const [params, setParams] = useQueryStates(generatorParsers, {
    urlKeys: generatorUrlKeys,
    history: 'replace',
    limitUrlUpdates: throttle(200),
  });

  const key = JSON.stringify(params);
  const state = useMemo<GeneratorState>(
    () => ({
      color: params.color,
      darkColor: params.darkColor,
      name: params.name,
      format: params.format,
      virtual: params.virtual,
      light: readScheme(params, 'light'),
      dark: readScheme(params, 'dark'),
    }),
    [key]
  );

  const update = useCallback(
    ({ light, dark, ...rest }: Partial<GeneratorState>) =>
      setParams({
        ...rest,
        ...(light && writeScheme('light', light)),
        ...(dark && writeScheme('dark', dark)),
      }),
    [setParams]
  );

  return { state, update };
}
