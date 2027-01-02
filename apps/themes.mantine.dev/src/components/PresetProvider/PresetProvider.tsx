'use client';

import { useEffect, useMemo, useState, useSyncExternalStore } from 'react';
import {
  type CSSVariablesResolver,
  MantineProvider,
  type MantineProviderProps,
  type MantineThemeOverride,
  useMantineColorScheme,
} from '@mantine/core';
import { useHotkeys } from '@mantine/hooks';
import { useGoogleFontsState } from '@/hooks/use-google-fonts';
import {
  applyThemeOverrides,
  getGoogleFontsUrl,
  getOverrideShadows,
  getPresetThemeInfo,
  getThemeExport,
  loadThemeParams,
  type ThemeOverrides,
  useStylesheets,
} from '@/preview';
import {
  embeddedColorSchemeManager,
  getEditorState,
  isEmbedded,
  postToEditor,
  subscribeToEditor,
} from './embedded-bridge';

const EMPTY_THEME: MantineThemeOverride = {};

const getServerSnapshot = () => null;
const getSearch = () => window.location.search;
const isConnected = () => getEditorState() !== null;

function subscribeToLocation(callback: () => void) {
  window.addEventListener('popstate', callback);
  return () => window.removeEventListener('popstate', callback);
}

function useThemeOverrides() {
  const editorState = useSyncExternalStore(subscribeToEditor, getEditorState, getServerSnapshot);
  const search = useSyncExternalStore(subscribeToLocation, getSearch, getServerSnapshot);
  const urlOverrides = useMemo(() => (search === null ? null : loadThemeParams(search)), [search]);
  return editorState?.overrides ?? urlOverrides;
}

function measure(value: string) {
  const node = document.createElement('div');
  node.style.cssText = 'position:absolute;visibility:hidden;height:0;';
  node.style.width = value;
  document.body.appendChild(node);
  const width = node.getBoundingClientRect().width;
  node.remove();
  return width;
}

function useOverridesResolver(
  resolver: CSSVariablesResolver | undefined,
  overrides: ThemeOverrides | null
) {
  const shadows = useMemo(() => (overrides ? getOverrideShadows(overrides) : null), [overrides]);

  return useMemo<CSSVariablesResolver | undefined>(() => {
    if (!shadows) {
      return resolver;
    }

    const shadowVariables = Object.fromEntries(
      Object.entries(shadows).map(([key, value]) => [`--mantine-shadow-${key}`, value])
    );

    return (theme) => {
      const result = resolver?.(theme) ?? { variables: {}, light: {}, dark: {} };
      return {
        variables: result.variables,
        light: { ...result.light, ...shadowVariables },
        dark: { ...result.dark, ...shadowVariables },
      };
    };
  }, [resolver, shadows]);
}

function PresetHotkeys() {
  const { toggleColorScheme } = useMantineColorScheme();

  useHotkeys([
    [
      'mod+J',
      () =>
        isEmbedded()
          ? postToEditor({ type: 'theme-editor:toggle-color-scheme' })
          : toggleColorScheme(),
    ],
  ]);

  return null;
}

export function PresetProvider({
  theme = EMPTY_THEME,
  colorSchemeManager,
  cssVariablesResolver,
  children,
  ...others
}: MantineProviderProps) {
  const overrides = useThemeOverrides();
  const { fonts, status } = useGoogleFontsState([
    overrides?.font,
    overrides?.headingsFont,
    overrides?.monoFont,
  ]);
  const [embeddedManager] = useState(() => (isEmbedded() ? embeddedColorSchemeManager() : null));
  const resolver = useOverridesResolver(cssVariablesResolver, overrides);

  const resolvedTheme = useMemo(
    () => (overrides ? applyThemeOverrides(theme, overrides, fonts) : theme),
    [theme, overrides, fonts]
  );

  useStylesheets([getGoogleFontsUrl(Array.from(fonts.values()))]);

  const connected = useSyncExternalStore(subscribeToEditor, isConnected, getServerSnapshot);

  useEffect(() => {
    postToEditor({
      type: 'theme-editor:ready',
      info: getPresetThemeInfo(theme, measure, cssVariablesResolver),
    });
  }, [theme, connected, cssVariablesResolver]);

  useEffect(() => {
    if (overrides) {
      postToEditor({ type: 'theme-editor:applied' });
    }
  }, [overrides]);

  useEffect(() => {
    if (connected && overrides && status !== 'loading') {
      postToEditor({
        type: 'theme-editor:export',
        overridesKey: JSON.stringify(overrides),
        export: status === 'ready' ? getThemeExport(resolvedTheme, resolver) : null,
      });
    }
  }, [resolvedTheme, resolver, connected, overrides, status]);

  return (
    <>
      <MantineProvider
        {...others}
        theme={resolvedTheme}
        cssVariablesResolver={resolver}
        colorSchemeManager={embeddedManager ?? colorSchemeManager}
      >
        <PresetHotkeys />
        {children}
      </MantineProvider>
    </>
  );
}
