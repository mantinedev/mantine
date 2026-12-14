import { type ColorOptions, DEFAULT_COLOR_OPTIONS } from './color-options';
import type { CustomColor } from './params';

export interface ColorPreset {
  /** Matches the name suggested for `color` by `suggestColorName` */
  name: string;
  color: string;
  darkColor?: string;
  light?: Partial<ColorOptions>;
  dark?: Partial<ColorOptions>;
}

export const COLOR_PRESETS: ColorPreset[] = [
  { name: 'opulent-blue', color: '#2455e6', darkColor: '#759aff', dark: {} },
  {
    name: 'denim',
    color: '#2243b6',
    darkColor: '#385bc1',
    light: { shade: 8, darkest: 28 },
    dark: { shade: 7, darkest: 28 },
  },
  {
    name: 'royal-night',
    color: '#1e3a8a',
    darkColor: '#34519a',
    light: { shade: 8, darkest: 24, lightChroma: 20 },
    dark: { shade: 7, darkest: 24, lightChroma: 20 },
  },
  { name: 'starstruck', color: '#4664a5' },
  { name: 'warm-blue', color: '#4f46e5', light: { hueShift: 10 } },
  { name: 'royalty', color: '#5b21b6', light: { shade: 8, darkest: 28 } },
  { name: 'purple-rain', color: '#7c3aed', light: { lightChroma: 20 } },
  { name: 'nebula', color: '#a104c3', light: { lightChroma: 20 } },
  { name: 'warm-purple', color: '#8a1f93', light: { shade: 7, darkest: 27 } },
  { name: 'eminence', color: '#6e3974', light: { shade: 8, darkest: 28 } },
  { name: 'fandango', color: '#b53389', light: { hueShift: -8 } },
  { name: 'raspberry', color: '#b00149', light: { shade: 7, darkest: 26 } },
  {
    name: 'red-herring',
    color: '#dc1a48',
    darkColor: '#bb2142',
    light: { hueShift: -8 },
    dark: { shade: 7, hueShift: -8 },
  },
  { name: 'red-inferno', color: '#b91c1c', light: { darkest: 32 } },
  { name: 'cranberry', color: '#9f1239', light: { shade: 7, darkest: 26 } },
  { name: 'lava', color: '#cf1020', light: { darkest: 32 } },
  { name: 'dark-orange', color: '#c2500a', light: { hueShift: -12 } },
  { name: 'rust', color: '#a83c09', light: { shade: 7, darkest: 27, hueShift: -10 } },
  { name: 'brownie', color: '#964b00', light: { shade: 7, darkest: 27, hueShift: -12 } },
  { name: 'coffee', color: '#6f4e37', light: { shade: 8, darkest: 28, lightChroma: 30 } },
  { name: 'botanical', color: '#4d6e2f', light: { shade: 7, hueShift: 10 } },
  {
    name: 'pine',
    color: '#2b5d34',
    darkColor: '#436f4a',
    light: { shade: 8, darkest: 28 },
    dark: { shade: 7, darkest: 28 },
  },
  { name: 'bold-irish', color: '#15803d', darkColor: '#1f7139', dark: { shade: 7 } },
  { name: 'amazon', color: '#387b54' },
  { name: 'opal-green', color: '#047857' },
  { name: 'evergreen', color: '#125b49', light: { shade: 8, darkest: 28 } },
  { name: 'prismarine', color: '#0f766e' },
  { name: 'plunge', color: '#035568', light: { shade: 8, darkest: 28 } },
  { name: 'blue-fjord', color: '#0e7490', light: { hueShift: 10 } },
  { name: 'wavy-navy', color: '#0369a1', light: { lightChroma: 20 } },
];

export function getPresetCustomColor(name: string | null | undefined): CustomColor | null {
  const preset = COLOR_PRESETS.find((item) => item.name === name);
  if (!preset) {
    return null;
  }

  return {
    name: preset.name,
    value: preset.color,
    ...(preset.light && { light: { ...DEFAULT_COLOR_OPTIONS, ...preset.light } }),
    ...(preset.dark && { dark: { ...DEFAULT_COLOR_OPTIONS, ...preset.dark } }),
    ...(preset.darkColor && { darkValue: preset.darkColor }),
  };
}
