'use client';

import { usePathname } from 'next/navigation';
import { ColorSchemeScript, MantineProvider } from '@mantine/core';
import { theme } from '../../theme';

function useForcedColorScheme() {
  return usePathname().split('/')[1] === 'shadows-generator' ? 'light' : undefined;
}

export function EditorColorSchemeScript() {
  return <ColorSchemeScript forceColorScheme={useForcedColorScheme()} />;
}

export function EditorThemeProvider({ children }: { children: React.ReactNode }) {
  const scheme = useForcedColorScheme();
  return (
    <MantineProvider key={scheme ?? 'editor'} theme={theme} forceColorScheme={scheme}>
      {children}
    </MantineProvider>
  );
}
