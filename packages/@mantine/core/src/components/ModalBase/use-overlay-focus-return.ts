import { useRef } from 'react';
import { useFocusReturn, useIsomorphicEffect, useLatestRef } from '@mantine/hooks';

interface FocusOrigin {
  parent?: FocusOrigin;
  closed: boolean;
  trigger: HTMLElement | null;
}

const openOrigins = new Map<string, FocusOrigin>();

export function useOverlayFocusReturn(id: string, opened: boolean, shouldReturnFocus: boolean) {
  const originRef = useRef<FocusOrigin | null>(null);
  const returnTargetRef = useRef<HTMLElement>(null);
  const enabled = useLatestRef(shouldReturnFocus);

  useIsomorphicEffect(() => {
    const focused = document.activeElement;
    const owner = focused?.closest('[role="dialog"]')?.getAttribute('data-mantine-overlay-opened');

    if (opened) {
      const origin: FocusOrigin = {
        parent: owner ? openOrigins.get(owner) : undefined,
        closed: false,
        trigger: null,
      };
      openOrigins.set(id, origin);
      originRef.current = origin;

      return () => {
        origin.closed = true;
        origin.trigger = enabled.current ? returnTargetRef.current : null;
        if (openOrigins.get(id) === origin) {
          openOrigins.delete(id);
        }
      };
    }

    let parent = originRef.current?.parent;
    originRef.current = null;
    if (owner) {
      returnTargetRef.current = null;
    } else if (parent?.closed) {
      if (focused && focused !== document.body && !document.getElementById(id)?.contains(focused)) {
        returnTargetRef.current = null;
      } else {
        while (parent?.closed) {
          returnTargetRef.current = parent.trigger;
          if (!parent.trigger) {
            break;
          }
          parent = parent.parent;
        }
      }
    }

    return undefined;
  }, [opened, id, enabled]);

  useFocusReturn({ opened, shouldReturnFocus, returnTargetRef });
}
