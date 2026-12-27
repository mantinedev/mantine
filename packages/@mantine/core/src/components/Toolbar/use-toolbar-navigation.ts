import { useCallback, useEffect, useRef } from 'react';

interface UseToolbarNavigationOptions {
  orientation: 'horizontal' | 'vertical';
  loop: boolean;
  dir: 'ltr' | 'rtl';
}

function getActiveElement(node: HTMLElement) {
  const root = node.getRootNode() as Document | ShadowRoot;
  return root.activeElement ?? node.ownerDocument.activeElement;
}

export function useToolbarNavigation({ orientation, loop, dir }: UseToolbarNavigationOptions) {
  const toolbarRef = useRef<HTMLDivElement>(null);
  const activeItemRef = useRef<HTMLElement | null>(null);
  const itemHasFocus = useRef(false);

  const getFocusableItems = useCallback((): HTMLElement[] => {
    const toolbar = toolbarRef.current;
    if (!toolbar) {
      return [];
    }
    return Array.from(
      toolbar.querySelectorAll<HTMLElement>('[data-toolbar-toggle]:not([data-disabled])')
    ).filter((item) => item.closest('[data-toolbar]') === toolbar);
  }, []);

  const syncTabIndex = useCallback(() => {
    const items = getFocusableItems();
    const tabStop =
      activeItemRef.current && items.includes(activeItemRef.current)
        ? activeItemRef.current
        : items[0];

    items.forEach((item) => {
      item.setAttribute('tabindex', item === tabStop ? '0' : '-1');
    });

    return tabStop;
  }, [getFocusableItems]);

  useEffect(() => {
    syncTabIndex();

    const node = toolbarRef.current;
    if (!node) {
      return undefined;
    }

    const observer = new MutationObserver(() => {
      const tabStop = syncTabIndex();
      const item = activeItemRef.current;
      if (itemHasFocus.current && item && item !== tabStop) {
        itemHasFocus.current = false;
        const activeElement = getActiveElement(node);
        if (
          !activeElement ||
          activeElement === node.ownerDocument.body ||
          (activeElement === item && item.hasAttribute('data-disabled'))
        ) {
          tabStop?.focus();
        }
      }
    });
    observer.observe(node, { childList: true, subtree: true, attributeFilter: ['data-disabled'] });

    return () => observer.disconnect();
  }, [syncTabIndex]);

  const handleKeyDown = useCallback(
    (event: React.KeyboardEvent<HTMLDivElement>) => {
      if (event.defaultPrevented || event.target !== getActiveElement(event.currentTarget)) {
        return;
      }

      const items = getFocusableItems();
      const currentIndex = items.findIndex((item) => item === event.target);
      if (currentIndex === -1) {
        return;
      }

      let nextIndex: number | null = null;

      const forwardKey = dir === 'rtl' ? 'ArrowLeft' : 'ArrowRight';
      const backwardKey = dir === 'rtl' ? 'ArrowRight' : 'ArrowLeft';

      const isForward =
        (orientation === 'horizontal' && event.key === forwardKey) ||
        (orientation === 'vertical' && event.key === 'ArrowDown');

      const isBackward =
        (orientation === 'horizontal' && event.key === backwardKey) ||
        (orientation === 'vertical' && event.key === 'ArrowUp');

      if (isForward) {
        event.preventDefault();
        if (currentIndex < items.length - 1) {
          nextIndex = currentIndex + 1;
        } else if (loop) {
          nextIndex = 0;
        }
      } else if (isBackward) {
        event.preventDefault();
        if (currentIndex > 0) {
          nextIndex = currentIndex - 1;
        } else if (loop) {
          nextIndex = items.length - 1;
        }
      } else if (event.key === 'Home') {
        event.preventDefault();
        nextIndex = 0;
      } else if (event.key === 'End') {
        event.preventDefault();
        nextIndex = items.length - 1;
      }

      if (nextIndex !== null) {
        items[nextIndex].focus();
      }
    },
    [orientation, loop, dir, getFocusableItems]
  );

  const handleItemFocus = useCallback(
    (event: React.FocusEvent<HTMLDivElement>) => {
      const target = event.target as HTMLElement;
      if (
        getActiveElement(event.currentTarget) === target &&
        getFocusableItems().includes(target)
      ) {
        activeItemRef.current = target;
        itemHasFocus.current = true;
        syncTabIndex();
      }
    },
    [getFocusableItems, syncTabIndex]
  );

  const handleItemBlur = useCallback((event: React.FocusEvent<HTMLDivElement>) => {
    if (
      event.target === activeItemRef.current &&
      (event.relatedTarget || (event.target.isConnected && !event.target.matches(':disabled')))
    ) {
      itemHasFocus.current = false;
    }
  }, []);

  return { toolbarRef, handleKeyDown, handleItemFocus, handleItemBlur };
}
