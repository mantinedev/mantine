import { createScopedKeydownHandler } from '../../core';
import { isMenuItemVisible, MENU_ITEM_FOCUS_SELECTOR } from './menu-item-utils';

interface MenuItemKeydownOptions {
  dir: 'ltr' | 'rtl';
  loop: boolean | undefined;
  dataDisabled: boolean | undefined;
  onKeyDown: React.KeyboardEventHandler<HTMLButtonElement>;
}

export function createMenuItemKeydownHandler({
  dir,
  loop,
  dataDisabled,
  onKeyDown,
}: MenuItemKeydownOptions) {
  return createScopedKeydownHandler({
    siblingSelector: MENU_ITEM_FOCUS_SELECTOR,
    siblingFilter: isMenuItemVisible,
    parentSelector: '[data-menu-dropdown]',
    orientation: 'vertical',
    dir,
    loop,
    onKeyDown(event) {
      onKeyDown(event);
      if (dataDisabled && (event.key === 'Enter' || event.key === ' ')) {
        event.preventDefault();
      }
    },
  });
}
