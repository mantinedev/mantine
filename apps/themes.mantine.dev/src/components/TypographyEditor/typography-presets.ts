import { getScaledValue, type ScaleGroup } from '@/preview';
import {
  DEFAULT_TYPOGRAPHY_STATE,
  type FontWeights,
  HEADING_KEYS,
  type HeadingKey,
  type HeadingWrap,
  type TypographyState,
} from './params';
import { getTypeScaleSizes } from './theme';

export interface TypographyPreset {
  name: string;
  state: TypographyState;
}

interface TypeScale {
  /** h6 size in px */
  base: number;
  ratio: number;
}

interface TypographyPresetOptions {
  font: string;
  headingsFont: string;
  monoFont: string;
  weights?: Partial<FontWeights>;
  headingsWeight?: number;
  headingsWrap?: HeadingWrap;

  /** Percent applied to the default font sizes */
  fontSizes?: number;

  /** Percent applied to the default line heights */
  lineHeights?: number;

  /** Percent applied to the default heading sizes or a type scale built from the h6 size */
  headingSizes?: number | TypeScale;

  /** Percent applied to the default heading line heights */
  headingLineHeights?: number;
  headingWeights?: Partial<Record<HeadingKey, number>>;
}

function scale<K extends string>(values: Record<K, number>, percent: number, group: ScaleGroup) {
  return Object.fromEntries(
    Object.entries<number>(values).map(([key, value]) => [
      key,
      getScaledValue(value, percent, group),
    ])
  ) as Record<K, number>;
}

function pickHeadings(field: 'size' | 'lineHeight') {
  return Object.fromEntries(
    HEADING_KEYS.map((key) => [key, DEFAULT_TYPOGRAPHY_STATE.headings[key][field]])
  ) as Record<HeadingKey, number>;
}

function getHeadingSizes(value: number | TypeScale | undefined) {
  if (value === undefined) {
    return pickHeadings('size');
  }

  return typeof value === 'number'
    ? scale(pickHeadings('size'), value, 'headingSizes')
    : getTypeScaleSizes(value.base, value.ratio);
}

function createTypographyPreset(name: string, options: TypographyPresetOptions): TypographyPreset {
  const defaults = DEFAULT_TYPOGRAPHY_STATE;
  const sizes = getHeadingSizes(options.headingSizes);
  const lineHeights =
    options.headingLineHeights === undefined
      ? pickHeadings('lineHeight')
      : scale(pickHeadings('lineHeight'), options.headingLineHeights, 'headingLineHeights');

  return {
    name,
    state: {
      ...defaults,
      font: options.font,
      headingsFont: options.headingsFont,
      monoFont: options.monoFont,
      weights: { ...defaults.weights, ...options.weights },
      fontSizes:
        options.fontSizes === undefined
          ? defaults.fontSizes
          : scale(defaults.fontSizes, options.fontSizes, 'fontSizes'),
      lineHeights:
        options.lineHeights === undefined
          ? defaults.lineHeights
          : scale(defaults.lineHeights, options.lineHeights, 'lineHeights'),
      headingsWeight: options.headingsWeight ?? defaults.headingsWeight,
      headingsWrap: options.headingsWrap ?? defaults.headingsWrap,
      headings: Object.fromEntries(
        HEADING_KEYS.map((key) => [
          key,
          {
            size: sizes[key],
            lineHeight: lineHeights[key],
            weight: options.headingWeights?.[key] ?? null,
          },
        ])
      ) as TypographyState['headings'],
    },
  };
}

export const TYPOGRAPHY_PRESETS: TypographyPreset[] = [
  createTypographyPreset('Product', {
    headingsFont: 'Plus Jakarta Sans',
    font: 'Figtree',
    monoFont: 'JetBrains Mono',
    weights: { medium: 500 },
    headingLineHeights: 90,
  }),
  createTypographyPreset('Compact', {
    headingsFont: 'IBM Plex Sans Condensed',
    font: 'IBM Plex Sans',
    monoFont: 'IBM Plex Mono',
    weights: { medium: 500, bold: 600 },
    headingsWeight: 600,
    fontSizes: 90,
    lineHeights: 90,
    headingSizes: 85,
  }),
  createTypographyPreset('Technical', {
    headingsFont: 'Geist Mono',
    font: 'Geist',
    monoFont: 'Geist Mono',
    weights: { medium: 500 },
    headingsWeight: 600,
    fontSizes: 95,
    headingSizes: 90,
  }),
  createTypographyPreset('Friendly', {
    headingsFont: 'Nunito',
    font: 'Nunito Sans',
    monoFont: 'Fira Code',
    headingsWeight: 800,
    fontSizes: 105,
    headingLineHeights: 90,
  }),
  createTypographyPreset('Geometric', {
    headingsFont: 'Sora',
    font: 'DM Sans',
    monoFont: 'Space Mono',
    weights: { medium: 500 },
    headingsWeight: 600,
    headingSizes: { base: 14, ratio: 1.25 },
    headingLineHeights: 85,
  }),
  createTypographyPreset('Expressive', {
    headingsFont: 'Bricolage Grotesque',
    font: 'Hanken Grotesk',
    monoFont: 'JetBrains Mono',
    weights: { medium: 500 },
    headingsWrap: 'balance',
    headingSizes: { base: 15, ratio: 1.25 },
    headingLineHeights: 85,
  }),
  createTypographyPreset('Industrial', {
    headingsFont: 'Barlow Condensed',
    font: 'Barlow',
    monoFont: 'Chivo Mono',
    weights: { medium: 500 },
    headingSizes: 115,
    headingLineHeights: 85,
  }),
  createTypographyPreset('Readable', {
    headingsFont: 'Lexend',
    font: 'Atkinson Hyperlegible Next',
    monoFont: 'Fira Mono',
    headingsWeight: 600,
    headingsWrap: 'pretty',
    fontSizes: 115,
    lineHeights: 115,
    headingSizes: 110,
  }),
  createTypographyPreset('Editorial', {
    headingsFont: 'Playfair Display',
    font: 'Source Serif 4',
    monoFont: 'Roboto Mono',
    headingsWrap: 'balance',
    fontSizes: 110,
    lineHeights: 110,
    headingSizes: { base: 16, ratio: 1.25 },
    headingLineHeights: 85,
  }),
  createTypographyPreset('Elegant', {
    headingsFont: 'Instrument Serif',
    font: 'Instrument Sans',
    monoFont: 'DM Mono',
    weights: { medium: 500, bold: 600 },
    headingsWeight: 400,
    headingsWrap: 'balance',
    headingSizes: 120,
    headingLineHeights: 85,
  }),
  createTypographyPreset('Newsroom', {
    headingsFont: 'Libre Franklin',
    font: 'Newsreader',
    monoFont: 'Courier Prime',
    headingsWrap: 'balance',
    fontSizes: 110,
    lineHeights: 105,
    headingSizes: 110,
    headingLineHeights: 85,
    headingWeights: { h1: 800, h2: 800 },
  }),
  createTypographyPreset('Warm', {
    headingsFont: 'Fraunces',
    font: 'Commissioner',
    monoFont: 'Spline Sans Mono',
    weights: { medium: 500 },
    headingsWeight: 600,
    fontSizes: 105,
    lineHeights: 105,
    headingSizes: 110,
    headingLineHeights: 90,
  }),
  createTypographyPreset('Bookish', {
    headingsFont: 'Lora',
    font: 'Literata',
    monoFont: 'IBM Plex Mono',
    weights: { medium: 500 },
    headingsWeight: 600,
    headingsWrap: 'pretty',
    fontSizes: 110,
    lineHeights: 115,
    headingLineHeights: 90,
  }),
  createTypographyPreset('Formal', {
    headingsFont: 'Libre Baskerville',
    font: 'Source Sans 3',
    monoFont: 'Roboto Mono',
    headingsWrap: 'balance',
    fontSizes: 105,
    headingSizes: 90,
    headingLineHeights: 90,
  }),
  createTypographyPreset('Sturdy', {
    headingsFont: 'Bitter',
    font: 'Public Sans',
    monoFont: 'Fira Mono',
    weights: { medium: 500 },
    headingLineHeights: 90,
  }),
  createTypographyPreset('Retro', {
    headingsFont: 'Young Serif',
    font: 'Albert Sans',
    monoFont: 'Courier Prime',
    weights: { medium: 500 },
    headingsWeight: 400,
    headingSizes: 110,
    headingLineHeights: 90,
  }),
];

export function isTypographyPresetActive(preset: TypographyPreset, state: TypographyState) {
  return JSON.stringify(preset.state) === JSON.stringify(state);
}

/** Families displayed in preset cards */
export const TYPOGRAPHY_PRESET_FAMILIES = Array.from(
  new Set(
    TYPOGRAPHY_PRESETS.flatMap(({ state }) => [state.headingsFont, state.font]).filter(
      (family): family is string => family !== null
    )
  )
);

/** Characters displayed in preset cards, preview fonts are loaded only for them */
export const TYPOGRAPHY_PRESETS_PREVIEW_TEXT = Array.from(
  new Set(TYPOGRAPHY_PRESET_FAMILIES.join(''))
).join('');
