import { createScopedKeydownHandler } from '../../core';

export const FOCUSABLE_MENU_ITEM =
  '[data-menu-item]:not(:disabled):not([disabled]):not([data-menu-load-more][aria-busy="true"])';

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
    siblingSelector: FOCUSABLE_MENU_ITEM,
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
