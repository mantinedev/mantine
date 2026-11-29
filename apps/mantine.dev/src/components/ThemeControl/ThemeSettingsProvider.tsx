import { useMemo } from 'react';
import { MantineProvider, MantineThemeOverride, mergeThemeOverrides } from '@mantine/core';
import { clamp, useLocalStorage } from '@mantine/hooks';
import { DemoColorProvider } from '@mantinex/demo';
import {
  DEFAULT_THEME_SETTINGS,
  getNeutralColors,
  NeutralTint,
  ThemeSettings,
  ThemeSettingsContext,
  ThemeSettingsContextValue,
} from './theme-settings';

interface ThemeSettingsProviderProps {
  theme: MantineThemeOverride;
  monochrome?: boolean;
  useDefaultTheme?: boolean;
  children: React.ReactNode;
}

export function ThemeSettingsProvider({
  theme,
  monochrome,
  useDefaultTheme,
  children,
}: ThemeSettingsProviderProps) {
  const [storedSettings, setSettings] = useLocalStorage<
    Partial<ThemeSettings> & { darkTint?: NeutralTint }
  >({
    key: 'mantine-docs-theme-settings',
    defaultValue: DEFAULT_THEME_SETTINGS,
  });

  const settings = useMemo(
    () => ({
      ...DEFAULT_THEME_SETTINGS,
      ...storedSettings,
      primaryColor:
        storedSettings.primaryColor === 'adaptive' || storedSettings.primaryColor === 'neutral'
          ? 'monochrome'
          : (storedSettings.primaryColor ?? DEFAULT_THEME_SETTINGS.primaryColor),
      neutralTint:
        storedSettings.neutralTint ?? storedSettings.darkTint ?? DEFAULT_THEME_SETTINGS.neutralTint,
      mixStrength: clamp(storedSettings.mixStrength ?? DEFAULT_THEME_SETTINGS.mixStrength, 2, 20),
    }),
    [storedSettings]
  );

  const mergedTheme = useMemo(
    () =>
      mergeThemeOverrides(theme, {
        primaryColor: monochrome ? 'monochrome' : settings.primaryColor,
        colors: getNeutralColors(monochrome ? DEFAULT_THEME_SETTINGS : settings),
      }),
    [theme, monochrome, settings]
  );

  const value = useMemo<ThemeSettingsContextValue>(
    () => ({
      settings,
      setPrimaryColor: (primaryColor) => setSettings((prev) => ({ ...prev, primaryColor })),
      setNeutralTint: (neutralTint) => setSettings((prev) => ({ ...prev, neutralTint })),
      setMixWithPrimary: (mixWithPrimary) => setSettings((prev) => ({ ...prev, mixWithPrimary })),
      setMixStrength: (mixStrength) => setSettings((prev) => ({ ...prev, mixStrength })),
      reset: () => setSettings(DEFAULT_THEME_SETTINGS),
    }),
    [settings, setSettings]
  );

  return (
    <ThemeSettingsContext.Provider value={value}>
      <MantineProvider theme={useDefaultTheme ? undefined : mergedTheme} defaultColorScheme="light">
        <DemoColorProvider>{children}</DemoColorProvider>
      </MantineProvider>
    </ThemeSettingsContext.Provider>
  );
}
