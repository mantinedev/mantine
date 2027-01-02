import { useCallback, useEffect, useRef } from 'react';
import { scopeTab } from './scope-tab';
import { canReceiveFocus, FOCUS_SELECTOR, focusable, tabbable } from './tabbable';

const activeTraps = new Set<React.RefObject<HTMLElement | null>>();

function getActiveElement(node: HTMLElement) {
  return (node.getRootNode() as unknown as DocumentOrShadowRoot).activeElement;
}

function hasNestedActiveTrap(ref: React.RefObject<HTMLElement | null>, node: HTMLElement) {
  const activeElement = getActiveElement(node);
  if (!activeElement) {
    return false;
  }

  for (const trap of activeTraps) {
    const nested = trap.current;
    if (
      trap !== ref &&
      nested &&
      nested !== node &&
      node.contains(nested) &&
      nested.contains(activeElement)
    ) {
      return true;
    }
  }

  return false;
}

function focusNode(node: HTMLElement) {
  const initialFocus = getActiveElement(node);
  const tryFocus = (element: HTMLElement) => {
    element.focus({ preventScroll: true });
    const activeElement = getActiveElement(node);
    return activeElement === element || activeElement !== initialFocus;
  };

  if (node.hasAttribute('data-autofocus') && canReceiveFocus(node) && tryFocus(node)) {
    return;
  }

  const preferred = Array.from(node.querySelectorAll<HTMLElement>('[data-autofocus]'));
  if (preferred.some((element) => canReceiveFocus(element) && tryFocus(element))) {
    return;
  }

  const children = Array.from(node.querySelectorAll<HTMLElement>(FOCUS_SELECTOR)).filter(
    (element) => !element.hasAttribute('data-autofocus')
  );
  if (
    children.some((element) => tabbable(element) && tryFocus(element)) ||
    children.some((element) => element.tabIndex < 0 && focusable(element) && tryFocus(element)) ||
    (focusable(node) && tryFocus(node))
  ) {
    return;
  }

  if (process.env.NODE_ENV === 'development') {
    // oxlint-disable-next-line no-console
    console.warn(
      '[@mantine/hooks/use-focus-trap] Failed to find focusable element within provided node',
      node
    );
  }
}

export function useFocusTrap(active = true): React.RefCallback<HTMLElement | null> {
  const ref = useRef<HTMLElement>(null);
  const focusTimeout = useRef<number | undefined>(undefined);

  const setRef = useCallback(
    (node: HTMLElement | null) => {
      if (!active || ref.current === node) {
        return;
      }

      window.clearTimeout(focusTimeout.current);
      ref.current = node;

      if (node) {
        const focusAtActivation = getActiveElement(node);
        const preserveFocus = node.hasAttribute('data-mantine-preserve-focus');
        focusTimeout.current = window.setTimeout(() => {
          focusTimeout.current = undefined;
          if (ref.current !== node || !node.isConnected) {
            return;
          }

          const activeElement = getActiveElement(node);
          if (
            (!preserveFocus && activeElement === focusAtActivation) ||
            !node.contains(activeElement)
          ) {
            focusNode(node);
          }
        });
      }
    },
    [active]
  );

  useEffect(() => {
    if (!active) {
      return undefined;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (
        event.key !== 'Tab' ||
        event.defaultPrevented ||
        !ref.current ||
        hasNestedActiveTrap(ref, ref.current)
      ) {
        return;
      }

      scopeTab(ref.current, event);
    };

    activeTraps.add(ref);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      activeTraps.delete(ref);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [active]);

  return setRef;
}
