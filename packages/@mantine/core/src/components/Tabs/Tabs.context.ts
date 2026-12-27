import { createContext } from 'react';
import { createSafeContext, GetStylesApi } from '../../core';
import type { TabsFactory } from './Tabs';

export const TabsListContext = createContext<{
  tabStop: string | null;
  setFocusedValue: (value: string | null) => void;
  registerTab: (value: string, tabIndex?: number) => () => void;
} | null>(null);

export interface TabsContextValue {
  id: string;
  value: string | null;
  orientation: 'horizontal' | 'vertical' | undefined;
  loop: boolean | undefined;
  activateTabWithKeyboard: boolean | undefined;
  allowTabDeactivation: boolean | undefined;
  onChange: (value: string | null) => void;
  getTabId: (value: string) => string;
  getPanelId: (value: string) => string;
  variant: string | undefined;
  color: string | undefined;
  radius: string | number | undefined;
  inverted: boolean | undefined;
  keepMounted: boolean | undefined;
  keepMountedMode: 'activity' | 'display-none' | undefined;
  placement: 'right' | 'left' | undefined;
  unstyled: boolean | undefined;
  autoContrast?: boolean;
  getStyles: GetStylesApi<TabsFactory>;
  mountedPanels: React.RefObject<Set<string>>;
  setMountedPanel: (value: string, mounted: boolean) => void;
}

export const [TabsProvider, useTabsContext] = createSafeContext<TabsContextValue>(
  'Tabs component was not found in the tree'
);
