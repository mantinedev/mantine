import type { MantineTheme } from '@mantine/core';
import { clamp } from '@mantine/hooks';

export const SHADOW_SIZES = ['xs', 'sm', 'md', 'lg', 'xl'] as const;
export type ShadowSize = (typeof SHADOW_SIZES)[number];

export const SHADOW_COLORS = ['black', 'gray', 'primary'] as const;
export type ShadowColor = (typeof SHADOW_COLORS)[number] | `#${string}`;

export interface ShadowLayer {
  x: number;
  y: number;
  blur: number;
  spread: number;

  /** Layer opacity in percent, 0–100 */
  opacity: number;

  /** Hex color of this layer, the shadow color is used when not set */
  color?: `#${string}`;
}

export type CustomShadows = Partial<Record<ShadowSize, ShadowLayer[]>>;

export interface ShadowSettings {
  /** Color of every layer, named color or hex */
  color: ShadowColor;

  /** Opacity of generated shadows in percent */
  strength: number;

  /** Dark color scheme opacity in percent of the light one, `null` uses the same opacity */
  darkOpacity: number | null;

  /** Blur of generated shadows in percent of the base blur */
  size: number;

  /** Vertical offset of generated shadows in percent */
  distance: number;

  /** Horizontal offset in percent of the vertical offset, negative values move shadows left */
  offset: number;

  /** Spread of the largest layer in percent of its blur */
  spread: number;

  /** Number of generated layers */
  layers: number;

  /** Shadows edited by hand, they are used instead of generated ones */
  custom: CustomShadows;
}

export const SHADOW_RANGES = {
  strength: { min: 0, max: 40 },
  darkOpacity: { min: 100, max: 400 },
  size: { min: 25, max: 250 },
  distance: { min: 0, max: 100 },
  offset: { min: -100, max: 100 },
  spread: { min: -50, max: 25 },
  layers: { min: 1, max: 4 },
} as const;

export const SHADOW_DEFAULTS: ShadowSettings = {
  color: 'black',
  strength: 12,
  darkOpacity: null,
  size: 100,
  distance: 50,
  offset: 0,
  spread: -12,
  layers: 2,
  custom: {},
};

const BASE_BLUR: Record<ShadowSize, number> = {
  xs: 3,
  sm: 6,
  md: 12,
  lg: 24,
  xl: 40,
};

const HEX_COLOR = /^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i;
const NUMBER = /^-?\d+(?:\.\d+)?$/;

export function isShadowColor(value: string): value is ShadowColor {
  return (SHADOW_COLORS as readonly string[]).includes(value) || HEX_COLOR.test(value);
}

function round(value: number, precision = 10) {
  const result = Math.round(value * precision) / precision;
  return Object.is(result, -0) ? 0 : result;
}

export function normalizeShadowSettings(settings: Partial<ShadowSettings>): ShadowSettings {
  const value = (key: keyof typeof SHADOW_RANGES, fallback: number) =>
    clamp(Math.round(fallback), SHADOW_RANGES[key].min, SHADOW_RANGES[key].max);

  return {
    color: settings.color && isShadowColor(settings.color) ? settings.color : SHADOW_DEFAULTS.color,
    strength: value('strength', settings.strength ?? SHADOW_DEFAULTS.strength),
    darkOpacity:
      settings.darkOpacity === null || settings.darkOpacity === undefined
        ? null
        : value('darkOpacity', settings.darkOpacity),
    size: value('size', settings.size ?? SHADOW_DEFAULTS.size),
    distance: value('distance', settings.distance ?? SHADOW_DEFAULTS.distance),
    offset: value('offset', settings.offset ?? SHADOW_DEFAULTS.offset),
    spread: value('spread', settings.spread ?? SHADOW_DEFAULTS.spread),
    layers: value('layers', settings.layers ?? SHADOW_DEFAULTS.layers),
    custom: settings.custom ?? {},
  };
}

export function isDefaultGenerator(settings: ShadowSettings) {
  return (
    settings.strength === SHADOW_DEFAULTS.strength &&
    settings.size === SHADOW_DEFAULTS.size &&
    settings.distance === SHADOW_DEFAULTS.distance &&
    settings.offset === SHADOW_DEFAULTS.offset &&
    settings.spread === SHADOW_DEFAULTS.spread &&
    settings.layers === SHADOW_DEFAULTS.layers
  );
}

export function getCustomSizes(settings: Pick<ShadowSettings, 'custom'>) {
  return SHADOW_SIZES.filter((size) => settings.custom[size] !== undefined);
}

export function generateShadowLayers(settings: ShadowSettings, size: ShadowSize): ShadowLayer[] {
  const { strength, distance, offset, spread, layers } = settings;
  if (strength === 0) {
    return [];
  }

  const blur = (BASE_BLUR[size] * settings.size) / 100;
  const lift = distance / 100;
  const ambientCount = layers === 1 ? 1 : layers - 1;
  const ambientWeight = ambientCount === 1 ? 1 : 1.4 / ambientCount;

  const layer = (y: number, layerBlur: number, layerSpread: number, weight: number) => ({
    x: round((y * offset) / 100),
    y: round(y),
    blur: round(layerBlur),
    spread: round(layerSpread),
    opacity: round(strength * weight),
  });

  const ambient = Array.from({ length: ambientCount }, (_, index) => {
    const layerBlur = blur * 2 ** (index - ambientCount + 1);
    return layer(layerBlur * lift * 0.5, layerBlur, (layerBlur * spread) / 100, ambientWeight);
  });

  if (layers === 1) {
    return ambient;
  }

  return [layer(Math.max(1, blur * lift * 0.1), Math.max(2, blur * 0.15), 0, 0.5), ...ambient];
}

export function getShadowLayers(settings: ShadowSettings): Record<ShadowSize, ShadowLayer[]> {
  return Object.fromEntries(
    SHADOW_SIZES.map((size) => [
      size,
      settings.custom[size] ?? generateShadowLayers(settings, size),
    ])
  ) as Record<ShadowSize, ShadowLayer[]>;
}

export function getShadowColorValue(color: ShadowColor) {
  if (color === 'black') {
    return '#000';
  }

  if (color === 'gray') {
    return 'var(--mantine-color-gray-9)';
  }

  if (color === 'primary') {
    return 'var(--mantine-primary-color-9)';
  }

  return color;
}

function hexToRgb(hex: string) {
  const value = hex.replace('#', '');
  const full =
    value.length === 3
      ? value
          .split('')
          .map((char) => char + char)
          .join('')
      : value;
  return [0, 2, 4].map((index) => Number.parseInt(full.slice(index, index + 2), 16));
}

function withOpacity(color: string, opacity: number) {
  const alpha = clamp(round(opacity, 1000), 0, 100);
  if (HEX_COLOR.test(color)) {
    return `rgba(${hexToRgb(color).join(', ')}, ${round(alpha / 100, 1000)})`;
  }

  return `color-mix(in srgb, ${color} ${alpha}%, transparent)`;
}

function toLength(value: number) {
  return value === 0 ? '0' : `${round(value)}px`;
}

export function toShadowValue(layers: ShadowLayer[], color: string, darkOpacity: number | null) {
  if (layers.length === 0) {
    return 'none';
  }

  return layers
    .map((layer) => {
      const lengths = [layer.x, layer.y, layer.blur, layer.spread].map(toLength).join(' ');
      const layerColor = layer.color ?? color;
      const light = withOpacity(layerColor, layer.opacity);
      const value =
        darkOpacity === null
          ? light
          : `light-dark(${light}, ${withOpacity(layerColor, (layer.opacity * darkOpacity) / 100)})`;
      return `${lengths} ${value}`;
    })
    .join(', ');
}

export function createShadows(
  settings: ShadowSettings,
  color = getShadowColorValue(settings.color)
): MantineTheme['shadows'] {
  const layers = getShadowLayers(settings);
  return Object.fromEntries(
    SHADOW_SIZES.map((size) => [size, toShadowValue(layers[size], color, settings.darkOpacity)])
  ) as MantineTheme['shadows'];
}

function splitTopLevel(value: string, separator: RegExp) {
  const parts: string[] = [];
  let depth = 0;
  let current = '';

  for (const char of value) {
    if (char === '(') {
      depth += 1;
    } else if (char === ')') {
      depth -= 1;
    }

    if (depth === 0 && separator.test(char)) {
      if (current.trim()) {
        parts.push(current.trim());
      }
      current = '';
    } else {
      current += char;
    }
  }

  if (current.trim()) {
    parts.push(current.trim());
  }

  return parts;
}

function parseLength(token: string) {
  if (token === '0') {
    return 0;
  }

  const scaled = token.match(/^calc\((-?[\d.]+)rem \* var\(--mantine-scale\)\)$/);
  if (scaled) {
    return Number(scaled[1]) * 16;
  }

  const plain = token.match(/^(-?[\d.]+)(px|rem|em)$/);
  if (plain) {
    return Number(plain[1]) * (plain[2] === 'px' ? 1 : 16);
  }

  return null;
}

function parseColor(token: string) {
  if (token === 'black') {
    return { rgb: [0, 0, 0], alpha: 1 };
  }

  if (HEX_COLOR.test(token)) {
    return { rgb: hexToRgb(token), alpha: 1 };
  }

  const match = token.match(
    /^rgba?\(\s*(\d+)[\s,]+(\d+)[\s,]+(\d+)(?:\s*[,/]\s*([\d.]+%?))?\s*\)$/
  );
  if (!match) {
    return null;
  }

  const alpha = match[4] ?? '1';
  return {
    rgb: [match[1], match[2], match[3]].map(Number),
    alpha: alpha.endsWith('%') ? Number.parseFloat(alpha) / 100 : Number(alpha),
  };
}

function toHex(rgb: number[]): `#${string}` {
  return `#${rgb.map((channel) => clamp(channel, 0, 255).toString(16).padStart(2, '0')).join('')}`;
}

export interface ParsedShadows {
  color: ShadowColor;
  custom: Record<ShadowSize, ShadowLayer[]>;
}

/** Reads `theme.shadows` back into layers, returns `null` when a value cannot be edited as layers */
export function parseShadows(shadows: Record<ShadowSize, string>): ParsedShadows | null {
  const parsed = {} as Record<ShadowSize, { layer: ShadowLayer; hex: `#${string}` }[]>;
  const counts = new Map<`#${string}`, number>();

  for (const size of SHADOW_SIZES) {
    const value = (shadows[size] ?? '').trim();
    parsed[size] = [];
    if (value === '' || value === 'none') {
      continue;
    }

    for (const part of splitTopLevel(value, /,/)) {
      const tokens = splitTopLevel(part, /\s/);
      const colorTokens = tokens.filter((token) => parseLength(token) === null);
      const lengths = tokens.map(parseLength).filter((length): length is number => length !== null);
      const color = colorTokens.length === 1 ? parseColor(colorTokens[0]) : null;

      if (!color || lengths.length < 2 || lengths.length > 4) {
        return null;
      }

      const hex = toHex(color.rgb);
      counts.set(hex, (counts.get(hex) ?? 0) + 1);
      const [x, y, blur = 0, spread = 0] = lengths;
      parsed[size].push({
        hex,
        layer: {
          x: round(x),
          y: round(y),
          blur: round(blur),
          spread: round(spread),
          opacity: round(color.alpha * 100),
        },
      });
    }
  }

  const main = [...counts.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? '#000000';
  const custom = Object.fromEntries(
    SHADOW_SIZES.map((size) => [
      size,
      parsed[size].map(({ layer, hex }) => (hex === main ? layer : { ...layer, color: hex })),
    ])
  ) as Record<ShadowSize, ShadowLayer[]>;

  return { color: main === '#000000' ? 'black' : main, custom };
}

const LAYER_COLOR = /^[0-9a-f]{6}$/i;

function parseLayer(query: string): ShadowLayer | null {
  const [x, y, blur, spread, opacity, color, ...rest] = query.split('_');
  const numbers = [x, y, blur, spread, opacity];
  if (
    rest.length > 0 ||
    !numbers.every((value) => value !== undefined && NUMBER.test(value)) ||
    (color !== undefined && !LAYER_COLOR.test(color))
  ) {
    return null;
  }

  return {
    x: Number(x),
    y: Number(y),
    blur: Math.max(0, Number(blur)),
    spread: Number(spread),
    opacity: clamp(Number(opacity), 0, 100),
    ...(color !== undefined && { color: `#${color.toLowerCase()}` as const }),
  };
}

export function parseCustomShadows(query: string): CustomShadows | null {
  const custom: CustomShadows = {};
  for (const item of query.split(',')) {
    const [size, layers = ''] = item.split(':');
    if (!(SHADOW_SIZES as readonly string[]).includes(size) || size in custom) {
      return null;
    }

    const parsed = layers === '' ? [] : layers.split('~').map(parseLayer);
    if (parsed.some((layer) => layer === null)) {
      return null;
    }

    custom[size as ShadowSize] = parsed as ShadowLayer[];
  }
  return Object.keys(custom).length > 0 ? custom : null;
}

function serializeLayer(layer: ShadowLayer) {
  const values = [layer.x, layer.y, layer.blur, layer.spread, layer.opacity].map((v) => round(v));
  return [...values, ...(layer.color ? [layer.color.slice(1)] : [])].join('_');
}

export function serializeCustomShadows(value: CustomShadows) {
  return SHADOW_SIZES.filter((size) => value[size] !== undefined)
    .map((size) => `${size}:${value[size]!.map(serializeLayer).join('~')}`)
    .join(',');
}
