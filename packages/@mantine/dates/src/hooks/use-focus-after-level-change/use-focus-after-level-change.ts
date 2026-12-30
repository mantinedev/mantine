import { RefObject, useEffect, useRef } from 'react';
import { focusOrRedirect } from '../use-pending-control-focus/use-pending-control-focus';

interface UseFocusAfterLevelChangeInput {
  rootRef: RefObject<HTMLElement | null>;
  level: string;
  disabled?: boolean;
}

interface PendingFocus {
  target: 'level' | 'grid';
  index: number;
  level: string;
}

export function useFocusAfterLevelChange({
  rootRef,
  level,
  disabled,
}: UseFocusAfterLevelChangeInput) {
  const pending = useRef<PendingFocus | null>(null);

  useEffect(() => {
    const request = pending.current;
    pending.current = null;

    if (!request || request.level === level || !rootRef.current) {
      return;
    }

    const root = rootRef.current;
    const controls = root.querySelectorAll<HTMLElement>('button[data-level-control]');
    const targets = new Set([
      request.target === 'level' ? controls[Math.min(request.index, controls.length - 1)] : null,
      ...root.querySelectorAll<HTMLElement>('table [tabindex="0"]'),
      ...controls,
      ...root.querySelectorAll<HTMLElement>('button[data-direction]'),
    ]);

    for (const node of targets) {
      if (node && node.tabIndex >= 0 && focusOrRedirect(node, { preventScroll: true })) {
        return;
      }
    }

    const grid = root.querySelector<HTMLElement>('table[role="grid"]');
    if (grid) {
      if (!grid.hasAttribute('tabindex')) {
        grid.tabIndex = -1;
      }
      focusOrRedirect(grid, { preventScroll: true });
    }
  });

  return () => {
    if (disabled || !rootRef.current || typeof document === 'undefined') {
      return;
    }

    const controls = Array.from(rootRef.current.querySelectorAll('[data-level-control]'));
    const index = document.activeElement ? controls.indexOf(document.activeElement) : -1;
    pending.current = {
      target: index === -1 ? 'grid' : 'level',
      index: Math.max(index, 0),
      level,
    };
  };
}
