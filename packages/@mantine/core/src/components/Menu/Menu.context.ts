import { createSafeContext, GetStylesApi } from '../../core';
import type { MenuFactory, MenuVariant } from './Menu';

export interface MenuContextValue {
  targetRef: React.RefObject<HTMLElement | null>;
  dropdownRef: React.RefObject<HTMLDivElement | null>;
  toggleDropdown: () => void;
  closeDropdownImmediately: () => void;
  closeDropdown: () => void;
  openDropdown: () => void;
  getItemIndex: (node: HTMLButtonElement) => number | null;
  closeOnItemClick: boolean | undefined;
  loop: boolean | undefined;
  trigger: 'click' | 'hover' | 'click-hover' | undefined;
  opened: boolean;
  unstyled: boolean | undefined;
  getStyles: GetStylesApi<MenuFactory>;
  menuItemTabIndex: -1 | 0 | undefined;
  openedViaClick: boolean;
  setOpenedViaClick: (value: boolean) => void;
  withInitialFocusPlaceholder: boolean | undefined;
  registerOpenSub: (closeFn: () => void) => () => void;
  hasSearch: boolean;
  registerSearch: () => () => void;
  registerSearchExitClear: (clear: () => void) => () => void;
  alignItemsLabels: 'all' | 'with-indicators' | 'none';
  checkIcon: React.ReactNode;
  variant: MenuVariant | undefined;
}

interface MenuInternalContextValue extends MenuContextValue {
  closeDropdownImmediately: (event?: MouseEvent) => void;
}

export const [MenuContextProvider, useMenuItemContext] =
  createSafeContext<MenuInternalContextValue>('Menu component was not found in the tree');

export const useMenuContext: () => MenuContextValue = useMenuItemContext;
