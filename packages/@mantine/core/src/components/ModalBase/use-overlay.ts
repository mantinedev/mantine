import { useState } from 'react';
import { useId, useWindowEvent } from '@mantine/hooks';
import { getEscapeLayer } from '../../utils/get-escape-layer';
import { TransitionOverride } from '../Transition';
import { useLockScroll } from './use-lock-scroll';
import { useOverlayFocusReturn } from './use-overlay-focus-return';
import { useStackFocusRestore } from './use-stack-focus-restore';

export interface UseOverlayInput {
  opened: boolean;
  onClose: () => void;
  id?: string;
  transitionProps?: TransitionOverride;
  trapFocus?: boolean;
  closeOnEscape?: boolean;
  returnFocus?: boolean;
  handledEscapeEvents?: WeakSet<KeyboardEvent>;
  stackActive?: boolean;
}

export interface UseOverlayReturn {
  _id: string;
  titleMounted: boolean;
  bodyMounted: boolean;
  shouldLockScroll: boolean;
  setTitleMounted: (value: boolean) => void;
  setBodyMounted: (value: boolean) => void;
  getTitleId: () => string;
  getBodyId: () => string;
  focusTrapActive: boolean;
  getContentProps: () => {
    role: 'dialog';
    tabIndex: -1;
    'aria-modal': true;
    'data-mantine-overlay-opened'?: string;
    'aria-describedby'?: string;
    'aria-labelledby'?: string;
  };
}

export function useOverlay({
  id,
  transitionProps,
  opened,
  trapFocus,
  closeOnEscape,
  onClose,
  returnFocus,
  handledEscapeEvents,
  stackActive = true,
}: UseOverlayInput): UseOverlayReturn {
  const _id = useId(id);
  const [titleMounted, setTitleMounted] = useState(false);
  const [bodyMounted, setBodyMounted] = useState(false);

  const shouldLockScroll = useLockScroll(opened, transitionProps);

  useWindowEvent(
    'keydown',
    (event) => {
      if (
        event.key === 'Escape' &&
        closeOnEscape &&
        !event.isComposing &&
        opened &&
        !handledEscapeEvents?.has(event) &&
        !getEscapeLayer(event)?.hasAttribute('data-mantine-escape-popover')
      ) {
        const boundary =
          event.target instanceof Element
            ? event.target.closest('[data-mantine-stop-propagation="true"], [aria-modal="true"]')
            : null;
        if (boundary?.getAttribute('data-mantine-stop-propagation') !== 'true') {
          handledEscapeEvents?.add(event);
          onClose();
        }
      }
    },
    { capture: true }
  );

  const shouldReturnFocus = !!returnFocus;
  const focusTrapActive = !!(opened && trapFocus && stackActive);
  useOverlayFocusReturn(_id, opened, shouldReturnFocus);
  useStackFocusRestore({ id: _id, opened, stackActive, focusTrapActive, shouldReturnFocus });

  const getTitleId = () => `${_id}-title`;
  const getBodyId = () => `${_id}-body`;

  const getContentProps: UseOverlayReturn['getContentProps'] = () => ({
    role: 'dialog',
    tabIndex: -1,
    'aria-modal': true,
    'data-mantine-overlay-opened': opened ? _id : undefined,
    'aria-describedby': bodyMounted ? getBodyId() : undefined,
    'aria-labelledby': titleMounted ? getTitleId() : undefined,
  });

  return {
    _id,
    titleMounted,
    bodyMounted,
    shouldLockScroll,
    setTitleMounted,
    setBodyMounted,
    getTitleId,
    getBodyId,
    focusTrapActive,
    getContentProps,
  };
}
