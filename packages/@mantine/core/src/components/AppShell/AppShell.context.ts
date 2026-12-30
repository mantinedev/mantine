import { createContext } from 'react';
import { createSafeContext, GetStylesApi } from '../../core';
import type { AppShellFactory } from './AppShell';
import { AppShellResizeController, AppShellResizeSection } from './AppShell.types';

type StaticPanels = Record<
  'navbar' | 'aside',
  { breakpoint: string | number | undefined; collapsed: boolean | undefined }
>;

export const AppShellStaticPanelsContext = createContext<StaticPanels | null>(null);

export interface AppShellContextValue {
  getStyles: GetStylesApi<AppShellFactory>;
  withBorder: boolean | undefined;
  zIndex: string | number | undefined;
  disabled: boolean | undefined;
  offsetScrollbars: boolean | undefined;
  mode: 'fixed' | 'static';
  resize: AppShellResizeController | undefined;
  rootRef: React.RefObject<HTMLDivElement | null>;
  resizeOffsets: Partial<Record<AppShellResizeSection, boolean>>;
}

export const [AppShellProvider, useAppShellContext] = createSafeContext<AppShellContextValue>(
  'AppShell was not found in tree'
);
