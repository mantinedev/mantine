import { DEFAULT_THEME } from '@mantine/core';
import {
  normalizeShadowSettings,
  parseShadows,
  serializeCustomShadows,
  SHADOW_DEFAULTS,
  type ShadowColor,
  type ShadowSettings,
} from '@/preview';

export interface ShadowPreset {
  name: string;

  /** Settings applied on top of generator defaults, the color set by the user is kept unless the preset sets one */
  settings: Partial<ShadowSettings>;
}

export const SHADOW_PRESETS: ShadowPreset[] = [
  {
    name: 'Default',
    settings: { custom: parseShadows(DEFAULT_THEME.shadows)?.custom ?? {} },
  },
  { name: 'Subtle', settings: { strength: 8, size: 75, distance: 35, spread: -10 } },
  { name: 'Soft', settings: { strength: 10, size: 150, distance: 45, spread: -15, layers: 3 } },
  { name: 'Crisp', settings: { strength: 18, size: 50, distance: 40, spread: 0 } },
  {
    name: 'Floating',
    settings: { strength: 16, size: 200, distance: 100, spread: -30, layers: 3 },
  },
  { name: 'Layered', settings: { strength: 12, size: 125, distance: 60, spread: -10, layers: 4 } },
  { name: 'Directional', settings: { strength: 14, distance: 80, offset: 60, spread: -10 } },
  {
    name: 'Tinted',
    settings: { color: 'primary', strength: 24, size: 150, distance: 60, spread: -25 },
  },
];

export function applyShadowPreset(preset: ShadowPreset, color: ShadowColor): ShadowSettings {
  return normalizeShadowSettings({ ...SHADOW_DEFAULTS, color, ...preset.settings });
}

export function isShadowPresetActive(preset: ShadowPreset, settings: ShadowSettings) {
  const applied = applyShadowPreset(preset, settings.color);
  return (
    applied.color === settings.color &&
    applied.strength === settings.strength &&
    applied.size === settings.size &&
    applied.distance === settings.distance &&
    applied.offset === settings.offset &&
    applied.spread === settings.spread &&
    applied.layers === settings.layers &&
    serializeCustomShadows(applied.custom) === serializeCustomShadows(settings.custom)
  );
}
