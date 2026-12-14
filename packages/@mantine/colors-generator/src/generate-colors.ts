import {
  clampChroma,
  formatHex,
  formatHex8,
  inGamut,
  formatHsl,
  formatRgb,
  modeHsl,
  modeOklch,
  modeRgb,
  type Oklch,
  type Rgb,
  useMode,
} from 'culori/fn';
import { lightnessRampForHue, STANDARD_LIGHTNESS_RAMP } from './ramp';

const oklch = useMode(modeOklch);
const rgb = useMode(modeRgb);
useMode(modeHsl);

export type MantineColorsTuple = readonly [
  string,
  string,
  string,
  string,
  string,
  string,
  string,
  string,
  string,
  string,
  ...string[],
];

export interface GenerateColorsOptions {
  /**
   * Index of the shade that is set to the input color, `0`–`9`.
   * With `'auto'`, the shade is picked by the lightness of the input color,
   * bright hues (yellow, lime, orange) land on lighter shades. Dark colors are moved
   * to a lighter shade when the remaining one or two shades would need a much steeper
   * lightness step than the rest of the scale to reach `darkest`.
   * @default 'auto'
   */
  baseShade?: number | 'auto';

  /**
   * OKLCH lightness of shade `0`, `0`–`1`
   * @default 0.97
   */
  lightest?: number;

  /**
   * OKLCH lightness of shade `9`, `0`–`1`
   * @default 0.4
   */
  darkest?: number;

  /**
   * Chroma of shade `0` relative to the chroma of the input color,
   * `0` is gray, `1` is as saturated as the input color
   * @default 0.1
   */
  lightestChroma?: number;

  /**
   * Chroma of shade `9` relative to the chroma of the input color,
   * `0` is gray, `1` is as saturated as the input color
   * @default 0.55
   */
  darkestChroma?: number;

  /**
   * Hue rotation in degrees across the whole scale, from shade `0` to shade `9`.
   * The base shade keeps the hue of the input color, lighter and darker shades
   * are rotated proportionally to their distance from it.
   * @default 0
   */
  hueShift?: number;
}

export const DEFAULT_GENERATE_COLORS_OPTIONS: Required<GenerateColorsOptions> = {
  baseShade: 'auto',
  lightest: 0.97,
  darkest: 0.4,
  lightestChroma: 0.1,
  darkestChroma: 0.55,
  hueShift: 0,
};

const NEUTRAL_CHROMA_THRESHOLD = 0.015;
const MIN_LIGHTNESS_STEP = 0.01;
const MAX_LIGHTNESS = 0.995;
const MIN_LIGHTNESS = 0.02;
const MAX_STEP_RATIO = 1.25;

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function round(value: number, digits: number) {
  return Number(value.toFixed(digits));
}

function nearestIndex(l: number, ramp: readonly number[]) {
  let best = 0;
  for (let i = 1; i < ramp.length; i += 1) {
    if (Math.abs(ramp[i] - l) < Math.abs(ramp[best] - l)) {
      best = i;
    }
  }
  return best;
}

function interpolate(from: number, to: number, t: number) {
  return from + (to - from) * t;
}

const inSrgb = inGamut('rgb');

function resolveMissingChannels(color: string) {
  return /^\s*oklch\(/i.test(color) ? color.replace(/(?<=[(\s/])none(?=[\s/)])/gi, '0') : color;
}

function toSrgbOklch(color: Oklch): Oklch {
  const clamped = clampChroma(color, 'oklch', 'rgb');
  const rounded: Oklch = {
    mode: 'oklch',
    l: round(clamped.l, 4),
    c: round(clamped.c, 4),
    h: round((((clamped.h ?? 0) % 360) + 360) % 360, 2),
  };

  while (rounded.c > 0 && !inSrgb(rounded)) {
    rounded.c = round(rounded.c - 0.0001, 4);
  }

  return rounded;
}

/** Keeps sRGB edge colors in gamut when compact OKLCH coordinates cannot represent their RGB bytes. */
function getBaseColor(input: string, seed: Oklch) {
  const mapped = toSrgbOklch(seed);
  const baseHex = formatHex(input)!;
  if (!inSrgb(input) || formatHex(mapped) === baseHex) {
    return mapped;
  }

  const { r, g, b } = rgb(baseHex)!;
  const inset = (channel: number) => clamp(channel, 0.00001, 0.99999);
  const precise = oklch({ mode: 'rgb', r: inset(r), g: inset(g), b: inset(b) })!;
  return {
    ...precise,
    l: round(precise.l, 9),
    c: round(precise.c, 9),
    h: round(precise.h ?? 0, 7),
  };
}

function formatOklch(color: Oklch, alpha: number) {
  return `oklch(${color.l} ${color.c} ${color.h ?? 0}${alpha < 1 ? ` / ${alpha}` : ''})`;
}

function formatWithAlpha(color: Oklch | Rgb, format: (color: Oklch | Rgb) => string) {
  const { alpha = 1, ...opaque } = color;
  const value = format(opaque);
  return alpha < 1 ? value.replace('(', 'a(').replace(')', `, ${alpha})`) : value;
}

interface LightnessRange {
  lightest: number;
  darkest: number;
}

function getLightnessRange(l: number, baseColorIndex: number, range: LightnessRange) {
  return {
    top: clamp(Math.max(range.lightest, l + baseColorIndex * MIN_LIGHTNESS_STEP), l, MAX_LIGHTNESS),
    bottom: clamp(
      Math.min(range.darkest, l - (9 - baseColorIndex) * MIN_LIGHTNESS_STEP),
      MIN_LIGHTNESS,
      l
    ),
  };
}

/**
 * Compares the lightness step below the base shade with the step above it. The allowed
 * ratio follows the reference ramp of the hue, bright hues get steeper dark steps.
 * Returns a positive value when the dark side is too steep, a negative value when the
 * light side is too steep and `0` when both sides are within `MAX_STEP_RATIO`.
 */
function getStepViolation(
  l: number,
  baseColorIndex: number,
  ramp: readonly number[],
  range: LightnessRange
) {
  if (baseColorIndex <= 0 || baseColorIndex >= 9) {
    return 0;
  }

  const { top, bottom } = getLightnessRange(l, baseColorIndex, range);
  const lightStep = (top - l) / baseColorIndex;
  const darkStep = (l - bottom) / (9 - baseColorIndex);

  if (lightStep <= 0 || darkStep <= 0) {
    return 0;
  }

  const rampRatio =
    (ramp[baseColorIndex] - ramp[9]) /
    (9 - baseColorIndex) /
    ((ramp[0] - ramp[baseColorIndex]) / baseColorIndex);
  const ratio = darkStep / lightStep;
  const maxDarkRatio = MAX_STEP_RATIO * Math.max(1, rampRatio);
  const maxLightRatio = MAX_STEP_RATIO * Math.max(1, 1 / rampRatio);

  if (ratio > maxDarkRatio) {
    return Math.log(ratio / maxDarkRatio);
  }

  if (1 / ratio > maxLightRatio) {
    return -Math.log(1 / ratio / maxLightRatio);
  }

  return 0;
}

function resolveBaseShade(
  seed: Oklch,
  baseShade: number | 'auto',
  neutral: boolean,
  range: LightnessRange
) {
  if (baseShade !== 'auto' && Number.isFinite(baseShade)) {
    return clamp(Math.round(baseShade), 0, 9);
  }

  const ramp = neutral ? STANDARD_LIGHTNESS_RAMP : lightnessRampForHue(seed.h ?? 0);
  let index = nearestIndex(seed.l, ramp);

  while (index >= 7) {
    const violation = getStepViolation(seed.l, index, ramp, range);
    if (violation <= 0 || Math.abs(getStepViolation(seed.l, index - 1, ramp, range)) >= violation) {
      break;
    }

    index -= 1;
  }

  return index;
}

/**
 * Generates 10 oklch shades from the given color value. An sRGB input color is
 * preserved at the base shade, other shades are interpolated in OKLCH from it to
 * the lightest and darkest ends and gamut-mapped to sRGB. Every shade keeps the input opacity.
 */
export function generateColorsMap(input: string, options?: GenerateColorsOptions) {
  return generatePalette(resolveMissingChannels(input), options);
}

function generatePalette(input: string, options?: GenerateColorsOptions) {
  const seed = oklch(input);

  if (!seed) {
    throw new Error(`Invalid color: ${input}`);
  }

  const { baseShade, lightest, darkest, lightestChroma, darkestChroma, hueShift } = {
    ...DEFAULT_GENERATE_COLORS_OPTIONS,
    ...options,
  };

  const seedChroma = seed.c ?? 0;
  const seedHue = seed.h ?? 0;
  const alpha = seed.alpha ?? 1;
  const neutral = seedChroma < NEUTRAL_CHROMA_THRESHOLD;
  const range = { lightest, darkest };
  const baseColorIndex = resolveBaseShade(seed, baseShade, neutral, range);
  const { top, bottom } = getLightnessRange(seed.l, baseColorIndex, range);

  const colors = Array.from({ length: 10 }, (_, index) => {
    if (index === baseColorIndex) {
      return formatOklch(getBaseColor(input, seed), alpha);
    }

    const lighter = index < baseColorIndex;
    const t = lighter
      ? (baseColorIndex - index) / baseColorIndex
      : (index - baseColorIndex) / (9 - baseColorIndex);

    const l = interpolate(seed.l, lighter ? top : bottom, t);
    const chroma = neutral
      ? seedChroma
      : interpolate(seedChroma, seedChroma * (lighter ? lightestChroma : darkestChroma), t);
    const h = seedHue + (hueShift * (index - baseColorIndex)) / 9;

    return formatOklch(toSrgbOklch({ mode: 'oklch', l, c: chroma, h }), alpha);
  });

  return { baseColorIndex, colors };
}

/**
 * Generates 10 oklch shades from the given color value and returns them as a
 * `MantineColorsTuple` of `oklch(...)` strings that can be used directly in
 * `theme.colors`. See `GenerateColorsOptions` for the available adjustments.
 */
export function generateColors(color: string, options?: GenerateColorsOptions) {
  return generateColorsMap(color, options).colors as unknown as MantineColorsTuple;
}

/**
 * Generates 10 shades from the given color value and returns them in multiple
 * color formats (`oklch`, `hex`, `rgb`, `hsl`) along with the index of the
 * shade that matches the input color (`baseColorIndex`).
 */
export function generateColorFormats(input: string, options?: GenerateColorsOptions) {
  const color = resolveMissingChannels(input);
  const { baseColorIndex, colors } = generatePalette(color, options);
  const parsed = colors.map((value, index) =>
    index === baseColorIndex && inSrgb(color) ? rgb(color)! : oklch(value)!
  );

  return {
    baseColorIndex,
    colors,
    formats: {
      oklch: colors,
      hex: parsed.map((value) => ((value.alpha ?? 1) < 1 ? formatHex8(value) : formatHex(value))),
      rgb: parsed.map((value) => formatWithAlpha(value, formatRgb)),
      hsl: parsed.map((value) => formatWithAlpha(value, formatHsl)),
    },
  };
}
