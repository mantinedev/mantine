import { useState } from 'react';
import { useFocusReturn, useId, useWindowEvent } from '@mantine/hooks';
import { getEscapeLayer } from '../../utils/get-escape-layer';
import { TransitionOverride } from '../Transition';
import { useLockScroll } from './use-lock-scroll';

interface UseModalInput {
  opened: boolean;
  onClose: () => void;
  id: string | undefined;
  transitionProps: TransitionOverride | undefined;
  trapFocus: boolean | undefined;
  closeOnEscape: boolean | undefined;
  returnFocus: boolean | undefined;
  handledEscapeEvents?: WeakSet<KeyboardEvent>;
}

export function useModal({
  id,
  transitionProps,
  opened,
  trapFocus,
  closeOnEscape,
  onClose,
  returnFocus,
  handledEscapeEvents,
}: UseModalInput) {
  const _id = useId(id);
  const [titleMounted, setTitleMounted] = useState(false);
  const [bodyMounted, setBodyMounted] = useState(false);

  const transitionDuration =
    typeof transitionProps?.duration === 'number' ? transitionProps?.duration : 200;
  const exitDuration =
    typeof transitionProps?.exitDuration === 'number'
      ? transitionProps.exitDuration
      : transitionDuration;

  const shouldLockScroll = useLockScroll({ opened, transitionDuration: exitDuration });

  useWindowEvent(
    'keydown',
    (event) => {
      if (
        event.key === 'Escape' &&
        closeOnEscape &&
        !event.isComposing &&
        opened &&
        !handledEscapeEvents?.has(event)
      ) {
        const shouldTrigger =
          (event.target as Element | null)?.getAttribute?.('data-mantine-stop-propagation') !==
            'true' && !getEscapeLayer(event)?.hasAttribute('data-mantine-escape-popover');
        if (shouldTrigger) {
          handledEscapeEvents?.add(event);
          onClose();
        }
      }
    },
    { capture: true }
  );

  useFocusReturn({ opened, shouldReturnFocus: trapFocus && returnFocus });

  return {
    _id,
    titleMounted,
    bodyMounted,
    shouldLockScroll,
    setTitleMounted,
    setBodyMounted,
  };
}
