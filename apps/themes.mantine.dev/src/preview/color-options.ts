import {
  DEFAULT_GENERATE_COLORS_OPTIONS,
  type GenerateColorsOptions,
} from '@mantine/colors-generator';
import { clamp } from '@mantine/hooks';

export interface ColorOptions {
  shade: number | null;
  lightest: number;
  darkest: number;
  lightChroma: number;
  darkChroma: number;
  hueShift: number;
}

export const COLOR_OPTION_KEYS = [
  'shade',
  'lightest',
  'darkest',
  'lightChroma',
  'darkChroma',
  'hueShift',
] as const;

export const COLOR_OPTION_RANGES = {
  lightest: { min: 85, max: 99 },
  darkest: { min: 10, max: 60 },
  lightChroma: { min: 0, max: 100 },
  darkChroma: { min: 0, max: 150 },
  hueShift: { min: -60, max: 60 },
} as const;

export const DEFAULT_COLOR = '#5474b4';

export const DEFAULT_COLOR_OPTIONS: ColorOptions = {
  shade: null,
  lightest: Math.round(DEFAULT_GENERATE_COLORS_OPTIONS.lightest * 100),
  darkest: Math.round(DEFAULT_GENERATE_COLORS_OPTIONS.darkest * 100),
  lightChroma: Math.round(DEFAULT_GENERATE_COLORS_OPTIONS.lightestChroma * 100),
  darkChroma: Math.round(DEFAULT_GENERATE_COLORS_OPTIONS.darkestChroma * 100),
  hueShift: DEFAULT_GENERATE_COLORS_OPTIONS.hueShift,
};

export function normalizeColorOptions(
  options: Partial<ColorOptions> | null | undefined
): ColorOptions {
  const shade = options?.shade ?? null;
  const read = (key: Exclude<keyof ColorOptions, 'shade'>) => {
    const value = options?.[key];
    const { min, max } = COLOR_OPTION_RANGES[key];
    return clamp(
      Math.round(Number.isFinite(value) ? value! : DEFAULT_COLOR_OPTIONS[key]),
      min,
      max
    );
  };

  return {
    shade: shade === null || !Number.isFinite(shade) ? null : clamp(Math.round(shade), 0, 9),
    lightest: read('lightest'),
    darkest: read('darkest'),
    lightChroma: read('lightChroma'),
    darkChroma: read('darkChroma'),
    hueShift: read('hueShift'),
  };
}

export function isDefaultColorOptions(options: ColorOptions | null | undefined) {
  return !options || COLOR_OPTION_KEYS.every((key) => options[key] === DEFAULT_COLOR_OPTIONS[key]);
}

export function toGenerateColorsOptions(
  options: ColorOptions | null | undefined
): GenerateColorsOptions {
  const resolved = options ?? DEFAULT_COLOR_OPTIONS;
  return {
    baseShade: resolved.shade ?? 'auto',
    lightest: resolved.lightest / 100,
    darkest: resolved.darkest / 100,
    lightestChroma: resolved.lightChroma / 100,
    darkestChroma: resolved.darkChroma / 100,
    hueShift: resolved.hueShift,
  };
}

export function serializeColorOptions(options: ColorOptions) {
  return COLOR_OPTION_KEYS.map((key) => {
    const value = options[key];
    return value === null ? 'a' : String(value);
  }).join('.');
}

const OPTIONS_PATTERN = /^(a|\d)(\.-?\d+){5}$/;

export function parseColorOptions(value: string): ColorOptions | null {
  if (!OPTIONS_PATTERN.test(value)) {
    return null;
  }

  const [shade, ...rest] = value.split('.');
  const numbers = rest.map(Number);
  return normalizeColorOptions({
    shade: shade === 'a' ? null : Number(shade),
    lightest: numbers[0],
    darkest: numbers[1],
    lightChroma: numbers[2],
    darkChroma: numbers[3],
    hueShift: numbers[4],
  });
}
