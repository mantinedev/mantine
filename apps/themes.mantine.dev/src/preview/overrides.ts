import {
  type CSSVariablesResolver,
  DEFAULT_THEME,
  isVirtualColor,
  type MantineColorShade,
  type MantineColorsTuple,
  type MantineTheme,
  type MantineThemeOverride,
  mergeMantineTheme,
  mergeThemeOverrides,
  rem,
  virtualColor,
} from '@mantine/core';
import { clamp } from '@mantine/hooks';
import { getPresetCustomColor } from './color-presets';
import { type GeneratedPalette, generatePalette, toHexColor } from './colors';
import { type GoogleFont, resolveFontStack, SYSTEM_FONT, SYSTEM_MONO_FONT } from './fonts';
import { NEUTRALS, resolveNeutral } from './neutrals';
import {
  type CustomColor,
  getVirtualColorNames,
  type HEADING_WRAPS,
  type ThemeOverrides,
} from './params';
import {
  getScaledValue,
  type PresetScales,
  SCALE_GROUPS,
  type ScaleGroup,
  type ScaleValue,
} from './scales';
import {
  createShadows,
  normalizeShadowSettings,
  SHADOW_DEFAULTS,
  SHADOW_SIZES,
  type ShadowSettings,
} from './shadows';

export interface PrimaryShade {
  light: MantineColorShade;
  dark: MantineColorShade;
}

export interface PresetColorSwatch {
  name: string;
  value: string;
  shades: string[];
  darkShades?: string[];
  custom: boolean;
  split?: { light: string; dark: string };
}

export interface PresetThemeInfo {
  primaryColor: string;
  primaryShade: PrimaryShade;
  colorNames: string[];
  swatches: PresetColorSwatch[];
  gray: string[];
  dark: string[];
  scales: PresetScales;
  white: string;
  black: string;
  fontWeights: { regular: number; medium: number; bold: number };
  headingsWeight: number;
  headingsWrap: (typeof HEADING_WRAPS)[number];
  defaultRadius: string;
  fonts: { body: string; headings: string; mono: string };
  shadows: Record<'light' | 'dark', MantineTheme['shadows']>;
  disabledOpacity: number;
}

const NEUTRAL_COLORS = ['gray', 'dark'];

const SHADOW_OVERRIDE_KEYS = [
  'shadowStrength',
  'shadowSize',
  'shadowDistance',
  'shadowColor',
  'shadowOffset',
  'shadowSpread',
  'shadowLayers',
  'shadowValues',
] as const;

export type ShadowOverrides = Pick<ThemeOverrides, (typeof SHADOW_OVERRIDE_KEYS)[number]>;

export function hasShadowOverrides(overrides: ShadowOverrides) {
  return SHADOW_OVERRIDE_KEYS.some((key) => overrides[key] !== null);
}

export function getShadowSettings(overrides: ShadowOverrides): ShadowSettings {
  return normalizeShadowSettings({
    color: overrides.shadowColor ?? undefined,
    strength: overrides.shadowStrength ?? undefined,
    size: overrides.shadowSize ?? undefined,
    distance: overrides.shadowDistance ?? undefined,
    offset: overrides.shadowOffset ?? undefined,
    spread: overrides.shadowSpread ?? undefined,
    layers: overrides.shadowLayers ?? undefined,
    custom: overrides.shadowValues ?? {},
  });
}

interface ToShadowOverridesOptions {
  /** Keeps opacity even when it equals the default, so that the theme editor knows shadows were edited, `true` by default */
  withMarker?: boolean;
}

/** Converts editor settings to theme params, values equal to defaults are omitted */
export function toShadowOverrides(
  settings: ShadowSettings,
  { withMarker = true }: ToShadowOverridesOptions = {}
): ShadowOverrides {
  const value = <T>(current: T, fallback: T) => (current === fallback ? null : current);

  return {
    shadowStrength: withMarker
      ? settings.strength
      : value(settings.strength, SHADOW_DEFAULTS.strength),
    shadowSize: value(settings.size, SHADOW_DEFAULTS.size),
    shadowDistance: value(settings.distance, SHADOW_DEFAULTS.distance),
    shadowColor: value(settings.color, SHADOW_DEFAULTS.color),
    shadowOffset: value(settings.offset, SHADOW_DEFAULTS.offset),
    shadowSpread: value(settings.spread, SHADOW_DEFAULTS.spread),
    shadowLayers: value(settings.layers, SHADOW_DEFAULTS.layers),
    shadowValues: Object.keys(settings.custom).length > 0 ? settings.custom : null,
  };
}

export const EMPTY_SHADOW_OVERRIDES = Object.fromEntries(
  SHADOW_OVERRIDE_KEYS.map((key) => [key, null])
) as ShadowOverrides;

function hasKey<T extends object>(object: T, key: string | null): key is Extract<keyof T, string> {
  return key !== null && Object.hasOwn(object, key);
}

function toWeight(value: number) {
  return String(clamp(Math.round(value / 100) * 100, 100, 900));
}

const SYSTEM_FAMILIES = ['-apple-system', 'system-ui'];
const SYSTEM_MONO_FAMILIES = ['ui-monospace', 'monospace'];

function getFirstFamily(stack: string) {
  const family = (stack.split(',')[0] ?? '').trim().replace(/^['"]|['"]$/g, '');
  if (SYSTEM_MONO_FAMILIES.includes(family)) {
    return SYSTEM_MONO_FONT;
  }
  return SYSTEM_FAMILIES.includes(family) ? SYSTEM_FONT : family;
}

function measureStatic(value: string) {
  const rem = value.match(/([\d.]+)rem/);
  if (rem) {
    return Number.parseFloat(rem[1]) * 16;
  }
  const px = value.match(/([\d.]+)px/);
  return px ? Number.parseFloat(px[1]) : Number.parseFloat(value) || 0;
}

function normalizePrimaryShade(theme: MantineTheme): PrimaryShade {
  return typeof theme.primaryShade === 'number'
    ? { light: theme.primaryShade, dark: theme.primaryShade }
    : theme.primaryShade;
}

function resolveTuple(theme: MantineTheme, name: string): MantineColorsTuple {
  const tuple = theme.colors[name];
  if (isVirtualColor(tuple)) {
    const light = (tuple as MantineColorsTuple & { light: string }).light;
    return theme.colors[light] ?? tuple;
  }
  return tuple;
}

function getScaleSource(theme: MantineTheme, group: ScaleGroup): Record<string, string> {
  const headings = Object.entries(theme.headings.sizes);
  switch (group) {
    case 'spacing':
      return theme.spacing;
    case 'radius':
      return theme.radius;
    case 'fontSizes':
      return theme.fontSizes;
    case 'lineHeights':
      return theme.lineHeights;
    case 'headingSizes':
      return Object.fromEntries(headings.map(([key, value]) => [key, value.fontSize]));
    case 'headingLineHeights':
      return Object.fromEntries(
        headings.map(([key, value]) => [key, String(value.lineHeight ?? '1.3')])
      );
  }
}
function readScale(
  values: Record<string, string>,
  unit: 'px' | '',
  measure: (value: string) => number
): ScaleValue[] {
  return Object.entries(values)
    .map(([key, value]) => {
      const number = unit === 'px' ? measure(value) : Number.parseFloat(value);
      return { key, value: Number.isFinite(number) ? Math.round(number * 100) / 100 : 0 };
    })
    .sort((a, b) => (unit === 'px' ? a.value - b.value : 0));
}
function toNumber(value: string | number | undefined, fallback: number) {
  const number = typeof value === 'number' ? value : Number.parseFloat(value ?? '');
  return Number.isFinite(number) ? number : fallback;
}
function toCssValue(value: number, unit: 'px' | '') {
  return unit === 'px' ? rem(value) : String(value);
}
function resolveScale(
  source: Record<string, string>,
  group: ScaleGroup,
  overrides: ThemeOverrides
): Record<string, string> | null {
  const config = SCALE_GROUPS[group];
  const values = overrides[`${group}Values`];

  if (values) {
    return Object.fromEntries(
      Object.entries(source).map(([key, value]) =>
        hasKey(values, key)
          ? [key, toCssValue(clamp(values[key], config.min, config.max), config.unit)]
          : [key, value]
      )
    );
  }

  const percent = clamp(overrides[group], config.scaleMin, config.scaleMax);
  if (percent === 100) {
    return null;
  }

  return Object.fromEntries(
    Object.entries(source).map(([key, value]) => [
      key,
      config.unit === 'px'
        ? `calc(${value} * ${percent / 100})`
        : String(getScaledValue(toNumber(value, 1.5), percent, group)),
    ])
  );
}
function getVirtualParts(theme: MantineTheme) {
  return new Set(
    Object.values(theme.colors).flatMap((tuple) =>
      isVirtualColor(tuple) ? [tuple.light, tuple.dark] : []
    )
  );
}

export function getPresetThemeInfo(
  themeOverride: MantineThemeOverride,
  measure: (value: string) => number,
  resolver?: CSSVariablesResolver
): PresetThemeInfo {
  const theme = mergeMantineTheme(DEFAULT_THEME, themeOverride);
  const primaryShade = normalizePrimaryShade(theme);
  const virtualParts = getVirtualParts(theme);
  const swatches = Object.keys(theme.colors)
    .filter((name) => !NEUTRAL_COLORS.includes(name) && !virtualParts.has(name))
    .map((name) => {
      const tuple = theme.colors[name];
      const shades = resolveTuple(theme, name);
      const light = isVirtualColor(tuple) ? theme.colors[tuple.light] : null;
      const dark = isVirtualColor(tuple) ? theme.colors[tuple.dark] : null;
      const split =
        light &&
        dark &&
        light.every((shade) => shade === light[0]) &&
        dark.every((shade) => shade === dark[0])
          ? { light: light[0], dark: dark[0] }
          : undefined;

      return {
        name,
        value: shades[primaryShade.light],
        shades: [...shades],
        ...(dark && { darkShades: [...dark] }),
        custom: !(name in DEFAULT_THEME.colors),
        ...(split && { split }),
      };
    })
    .sort((a, b) => Number(b.custom) - Number(a.custom));

  const scales = Object.fromEntries(
    (Object.keys(SCALE_GROUPS) as ScaleGroup[]).map((group) => [
      group,
      readScale(getScaleSource(theme, group), SCALE_GROUPS[group].unit, measure),
    ])
  ) as PresetScales;

  const variables = resolver?.(theme);
  const getShadows = (scheme: 'light' | 'dark') =>
    Object.fromEntries(
      SHADOW_SIZES.map((size) => {
        const key = `--mantine-shadow-${size}` as const;
        return [size, variables?.[scheme][key] ?? variables?.variables[key] ?? theme.shadows[size]];
      })
    ) as MantineTheme['shadows'];

  return {
    primaryColor: theme.primaryColor,
    primaryShade,
    colorNames: Object.keys(theme.colors),
    swatches,
    gray: [...theme.colors.gray],
    dark: [...theme.colors.dark],
    scales,
    white: toHexColor(theme.white) || theme.white,
    black: toHexColor(theme.black) || theme.black,
    fontWeights: {
      regular: toNumber(theme.fontWeights.regular, 400),
      medium: toNumber(theme.fontWeights.medium, 500),
      bold: toNumber(theme.fontWeights.bold, 700),
    },
    headingsWeight: toNumber(theme.headings.fontWeight, 700),
    headingsWrap: theme.headings.textWrap,
    defaultRadius: typeof theme.defaultRadius === 'string' ? theme.defaultRadius : '',
    fonts: {
      body: getFirstFamily(theme.fontFamily),
      headings: getFirstFamily(theme.headings.fontFamily ?? theme.fontFamily),
      mono: getFirstFamily(theme.fontFamilyMonospace),
    },
    shadows: { light: getShadows('light'), dark: getShadows('dark') },
    disabledOpacity: theme.disabledOpacity,
  };
}

export const DEFAULT_PRESET_INFO = getPresetThemeInfo({}, measureStatic);

export function getOverrideShadows(overrides: ThemeOverrides) {
  return hasShadowOverrides(overrides) ? createShadows(getShadowSettings(overrides)) : null;
}

export interface CustomPalette extends CustomColor, GeneratedPalette {
  darkPalette: GeneratedPalette | null;
}

export function getCustomPalettes(
  overrides: Pick<ThemeOverrides, 'customColors' | 'primaryColor'>,
  colorNames: string[]
): CustomPalette[] {
  const customColors = overrides.customColors ?? [];
  const preset = customColors.some((color) => color.name === overrides.primaryColor)
    ? null
    : getPresetCustomColor(overrides.primaryColor);

  return [...customColors, ...(preset ? [preset] : [])].flatMap((color) => {
    const reserved = colorNames.includes(color.name) || ['white', 'black'].includes(color.name);
    const palette = reserved ? null : generatePalette(color.value, color.light);
    if (!palette) {
      return [];
    }
    const darkPalette = color.dark
      ? generatePalette(color.darkValue ?? color.value, color.dark)
      : null;
    return [{ ...color, ...palette, darkPalette }];
  });
}

export function getCustomPaletteShade(palette: CustomPalette): PrimaryShade {
  return {
    light: palette.baseColorIndex,
    dark: (palette.darkPalette ?? palette).baseColorIndex,
  };
}

export function getPrimaryShades(
  info: PresetThemeInfo,
  primaryColor: string | null,
  palettes: CustomPalette[],
  scheme: 'light' | 'dark'
) {
  const name = primaryColor ?? info.primaryColor;
  const custom = palettes.find((palette) => palette.name === name);
  const swatch =
    info.swatches.find((item) => item.name === name) ??
    info.swatches.find((item) => item.name === info.primaryColor);

  return (
    (scheme === 'dark' ? custom?.darkPalette?.shades : undefined) ??
    custom?.shades ??
    (scheme === 'dark' ? swatch?.darkShades : undefined) ??
    swatch?.shades ??
    []
  );
}

export function applyThemeOverrides(
  themeOverride: MantineThemeOverride,
  overrides: ThemeOverrides,
  fonts: Map<string, GoogleFont>
): MantineThemeOverride {
  const theme = mergeMantineTheme(DEFAULT_THEME, themeOverride);
  const patch: MantineThemeOverride = {};
  const headings: Partial<MantineTheme['headings']> = {};
  const colors: Record<string, MantineColorsTuple> = {};

  const customPalettes = getCustomPalettes(overrides, Object.keys(theme.colors));
  customPalettes.forEach((palette) => {
    if (palette.darkPalette) {
      const names = getVirtualColorNames(palette.name);
      colors[names.light] = palette.shades as unknown as MantineColorsTuple;
      colors[names.dark] = palette.darkPalette.shades as unknown as MantineColorsTuple;
      colors[palette.name] = virtualColor({ name: palette.name, ...names });
    } else {
      colors[palette.name] = palette.shades as unknown as MantineColorsTuple;
    }
  });

  const customPrimary = customPalettes.find((palette) => palette.name === overrides.primaryColor);

  NEUTRALS.forEach((neutral) => {
    const ramp = resolveNeutral(
      neutral,
      overrides[`${neutral}Neutral`],
      overrides[`${neutral}Custom`]
    );
    if (ramp) {
      colors[neutral] = ramp as unknown as MantineColorsTuple;
    }
  });

  if (Object.keys(colors).length > 0) {
    patch.colors = colors;
  }

  if (
    customPrimary ||
    (hasKey(theme.colors, overrides.primaryColor) &&
      !NEUTRAL_COLORS.includes(overrides.primaryColor) &&
      !getVirtualParts(theme).has(overrides.primaryColor))
  ) {
    patch.primaryColor = overrides.primaryColor!;
  }

  if (
    customPrimary ||
    overrides.primaryShadeLight !== null ||
    overrides.primaryShadeDark !== null
  ) {
    const primaryShade = customPrimary
      ? getCustomPaletteShade(customPrimary)
      : normalizePrimaryShade(theme);
    patch.primaryShade = {
      light: clamp(overrides.primaryShadeLight ?? primaryShade.light, 0, 9) as MantineColorShade,
      dark: clamp(overrides.primaryShadeDark ?? primaryShade.dark, 0, 9) as MantineColorShade,
    };
  }

  if (overrides.white) {
    patch.white = overrides.white;
  }

  if (overrides.black) {
    patch.black = overrides.black;
  }

  const fontFamily = resolveFontStack(overrides.font, fonts);
  if (fontFamily) {
    patch.fontFamily = fontFamily;
  }

  const monoFont = resolveFontStack(overrides.monoFont, fonts);
  if (monoFont) {
    patch.fontFamilyMonospace = monoFont;
  }

  const fontWeights = {
    ...(overrides.fontWeightRegular !== null && { regular: toWeight(overrides.fontWeightRegular) }),
    ...(overrides.fontWeightMedium !== null && { medium: toWeight(overrides.fontWeightMedium) }),
    ...(overrides.fontWeightBold !== null && { bold: toWeight(overrides.fontWeightBold) }),
  };
  if (Object.keys(fontWeights).length > 0) {
    patch.fontWeights = fontWeights;
  }

  const headingsFont = resolveFontStack(overrides.headingsFont, fonts);
  if (headingsFont) {
    headings.fontFamily = headingsFont;
  }

  if (overrides.headingsWeight !== null) {
    headings.fontWeight = toWeight(overrides.headingsWeight);
  }

  if (overrides.headingsWrap) {
    headings.textWrap = overrides.headingsWrap;
  }

  const spacing = resolveScale(theme.spacing, 'spacing', overrides);
  if (spacing) {
    patch.spacing = spacing;
  }

  const radius = resolveScale(theme.radius, 'radius', overrides);
  if (radius) {
    patch.radius = radius;
  }

  const fontSizes = resolveScale(theme.fontSizes, 'fontSizes', overrides);
  if (fontSizes) {
    patch.fontSizes = fontSizes;
  }

  const lineHeights = resolveScale(theme.lineHeights, 'lineHeights', overrides);
  if (lineHeights) {
    patch.lineHeights = lineHeights;
  }

  const headingSizes = resolveScale(
    getScaleSource(theme, 'headingSizes'),
    'headingSizes',
    overrides
  );
  const headingLineHeights = resolveScale(
    getScaleSource(theme, 'headingLineHeights'),
    'headingLineHeights',
    overrides
  );
  if (headingSizes || headingLineHeights) {
    headings.sizes = Object.fromEntries(
      Object.entries(theme.headings.sizes).map(([key, value]) => [
        key,
        {
          ...value,
          fontSize: headingSizes?.[key] ?? value.fontSize,
          lineHeight: headingLineHeights?.[key] ?? value.lineHeight,
        },
      ])
    ) as MantineTheme['headings']['sizes'];
  }

  if (Object.keys(headings).length > 0) {
    patch.headings = headings;
  }

  if (hasKey(theme.radius, overrides.defaultRadius)) {
    patch.defaultRadius = overrides.defaultRadius;
  }

  const shadows = getOverrideShadows(overrides);
  if (shadows) {
    patch.shadows = shadows;
  }

  if (overrides.disabledOpacity !== null) {
    patch.disabledOpacity = clamp(overrides.disabledOpacity, 0, 1);
  }

  return mergeThemeOverrides(themeOverride, patch);
}
