export const MENU_ITEM_FOCUS_SELECTOR = '[data-menu-item]:not([disabled], :disabled)';

export function isMenuItemVisible(item: HTMLElement): boolean {
  if (item.checkVisibility) {
    return item.checkVisibility({ visibilityProperty: true });
  }

  const { visibility } = getComputedStyle(item);
  if (visibility === 'hidden' || visibility === 'collapse') {
    return false;
  }

  for (let node: HTMLElement | null = item; node; node = node.parentElement) {
    if (getComputedStyle(node).display === 'none') {
      return false;
    }
  }

  return true;
}

export function getFirstFocusableMenuItem(dropdown: HTMLElement | null): HTMLElement | undefined {
  const items = Array.from(dropdown?.querySelectorAll<HTMLElement>(MENU_ITEM_FOCUS_SELECTOR) ?? []);
  return items.find(isMenuItemVisible);
}

export function createMenuItemClickHandler(
  dataDisabled: boolean | undefined,
  onClick: React.MouseEventHandler<HTMLButtonElement> | undefined,
  onAction: () => void
): React.MouseEventHandler<HTMLButtonElement> {
  return (event) => {
    if (dataDisabled) {
      event.preventDefault();
      return;
    }

    onClick?.(event);
    onAction();
  };
}
