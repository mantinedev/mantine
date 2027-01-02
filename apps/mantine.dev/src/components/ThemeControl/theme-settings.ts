import { createContext, useContext } from 'react';
import { mixNeutralColors } from '@mantine/colors-generator';
import {
  darkColdColors,
  darkColors,
  darkWarmColors,
  DEFAULT_THEME,
  grayColdColors,
  grayWarmColors,
  MantineColorsTuple,
} from '@mantine/core';

export type NeutralTint = 'default' | 'warm' | 'cold';

export interface ThemeSettings {
  primaryColor: string;
  neutralTint: NeutralTint;
  mixWithPrimary: boolean;
  mixStrength: number;
}

export const DEFAULT_THEME_SETTINGS: ThemeSettings = {
  primaryColor: 'blue',
  neutralTint: 'default',
  mixWithPrimary: false,
  mixStrength: 8,
};

export const PRIMARY_COLOR_OPTIONS = Object.keys(DEFAULT_THEME.colors).filter(
  (color) => color !== 'dark' && color !== 'gray'
);

const DARK_TINT_COLORS: Record<NeutralTint, MantineColorsTuple> = {
  default: darkColors,
  warm: darkWarmColors,
  cold: darkColdColors,
};

const GRAY_TINT_COLORS: Record<NeutralTint, MantineColorsTuple> = {
  default: DEFAULT_THEME.colors.gray,
  warm: grayWarmColors,
  cold: grayColdColors,
};

const LIGHT_MIX_STRENGTH_SCALE = 0.4;

function getTintedColors(
  base: MantineColorsTuple,
  { mixWithPrimary, primaryColor, mixStrength }: ThemeSettings,
  strengthScale = 1
) {
  const tint = DEFAULT_THEME.colors[primaryColor]?.[6];
  return primaryColor !== 'monochrome' && mixWithPrimary && tint && mixStrength > 0
    ? mixNeutralColors(base, tint, mixStrength * strengthScale)
    : base;
}

export function getNeutralColors(settings: ThemeSettings) {
  return {
    dark: getTintedColors(DARK_TINT_COLORS[settings.neutralTint], settings),
    gray: getTintedColors(
      GRAY_TINT_COLORS[settings.neutralTint],
      settings,
      LIGHT_MIX_STRENGTH_SCALE
    ),
  };
}

export interface ThemeSettingsContextValue {
  settings: ThemeSettings;
  setPrimaryColor: (color: string) => void;
  setNeutralTint: (tint: NeutralTint) => void;
  setMixWithPrimary: (value: boolean) => void;
  setMixStrength: (value: number) => void;
  reset: () => void;
}

export const ThemeSettingsContext = createContext<ThemeSettingsContextValue | null>(null);

export function useThemeSettings() {
  const ctx = useContext(ThemeSettingsContext);
  if (!ctx) {
    throw new Error('useThemeSettings must be used within ThemeSettingsProvider');
  }
  return ctx;
}
