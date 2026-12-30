import { useEffect, useRef } from 'react';
import { useProps } from '../../../core';

interface UseDropdownPressInput<T extends HTMLElement> {
  onPress?: (source: 'mouse' | undefined, event: React.MouseEvent<T>) => void;
  onClickPrevented?: () => void;
  openOnFocus?: () => void;
  shouldOpenOnFocus?: (event: React.FocusEvent<T>) => boolean;
  disabled?: boolean;
  focusTarget?: boolean;
  withOverlay?: boolean;
  capturePointer?: boolean;
  targetType?: 'input' | 'button' | 'group';
  fieldRef?: React.RefObject<HTMLElement | null>;
  handlers?: React.HTMLAttributes<T>;
}

interface PressGesture {
  handled: boolean;
  released: boolean;
  controller: AbortController;
  onClickPrevented?: () => void;
}

function isEditable(target: HTMLElement) {
  return target.matches('input, textarea, select') || target.isContentEditable;
}

function trackPress<T extends HTMLElement>(
  event: React.PointerEvent<T>,
  gesture: React.RefObject<PressGesture | null>,
  handled: boolean
) {
  const { currentTarget, pointerId, button } = event;
  const root = currentTarget.getRootNode();
  const ownerDocument = currentTarget.ownerDocument;
  const controller = new AbortController();
  const options = { capture: true, signal: controller.signal };
  const current: PressGesture = { handled, released: false, controller };
  gesture.current = current;

  const reset = () => {
    controller.abort();
    gesture.current = null;
  };

  const end = (release: PointerEvent) => {
    if (release.pointerId !== pointerId || current.released) {
      return;
    }

    if (
      release.type === 'pointercancel' ||
      button !== 0 ||
      !release.composedPath().includes(currentTarget)
    ) {
      reset();
    } else {
      current.released = true;
      ownerDocument.addEventListener('keydown', reset, options);
    }
  };

  root.addEventListener('pointerup', end as EventListener, options);
  if (root !== ownerDocument) {
    ownerDocument.addEventListener('pointerup', end, { signal: controller.signal });
  }
  ownerDocument.addEventListener('pointercancel', end, options);
  ownerDocument.addEventListener('pointerdown', reset, options);
  return current;
}

export function useDropdownPress<T extends HTMLElement>({
  onPress,
  onClickPrevented,
  openOnFocus,
  shouldOpenOnFocus,
  disabled,
  focusTarget = true,
  withOverlay: withOverlayProp,
  capturePointer,
  targetType,
  fieldRef,
  handlers,
}: UseDropdownPressInput<T>) {
  const { withOverlay } = useProps('Popover', null, { withOverlay: withOverlayProp });
  const gesture = useRef<PressGesture | null>(null);
  const openedOnFocus = useRef(false);

  useEffect(() => () => gesture.current?.controller.abort(), []);

  const disabledSelector = ':disabled, [data-disabled], [aria-disabled="true"]';
  const getField = (event: React.SyntheticEvent<T>) => {
    const target = event.target as HTMLElement;
    return targetType === 'group' && target.matches('input, select') ? target : fieldRef?.current;
  };

  const isDisabled = (target: HTMLElement) => disabled || target.matches(disabledSelector);

  const isNestedButton = (event: React.SyntheticEvent<T>) => {
    const button = (event.target as Element).closest<HTMLElement>('button');
    return (
      button &&
      button !== event.currentTarget &&
      button !== fieldRef?.current &&
      event.currentTarget.contains(button)
    );
  };

  const canPress = (event: React.MouseEvent<T>) =>
    !event.defaultPrevented &&
    !event.ctrlKey &&
    event.button === 0 &&
    !isNestedButton(event) &&
    !isDisabled(event.currentTarget) &&
    !getField(event)?.matches(disabledSelector);

  const handlePointerDown = (event: React.PointerEvent<T>) => {
    handlers?.onPointerDown?.(event);
    const isMouse = event.pointerType === 'mouse';
    const allowed = canPress(event);
    openedOnFocus.current = false;
    const press = trackPress(event, gesture, isMouse || !allowed);
    if (isMouse && allowed) {
      press.onClickPrevented = onClickPrevented;
      if ((withOverlay || capturePointer) && event.isTrusted) {
        (event.target as Element).setPointerCapture(event.pointerId);
      }
      const target = getField(event) || event.currentTarget;
      if (
        focusTarget &&
        ((fieldRef && event.target !== target) || !isEditable(event.target as HTMLElement))
      ) {
        target.focus({ preventScroll: true });
      }
      onPress?.('mouse', event);
    }
  };

  const handleMouseDown = (event: React.MouseEvent<T>) => {
    handlers?.onMouseDown?.(event);
    if (
      ((targetType === 'button' && !isEditable(event.target as HTMLElement)) ||
        (fieldRef && event.target !== getField(event))) &&
      gesture.current?.handled &&
      canPress(event)
    ) {
      event.preventDefault();
    }
  };

  const handleClick = (event: React.MouseEvent<T>) => {
    const press = gesture.current;
    const handled = press?.released && press.handled && event.detail !== 0;
    press?.controller.abort();
    gesture.current = null;
    if (!event.isTrusted && event.detail === 0) {
      openedOnFocus.current = false;
    }

    if (handled && event.defaultPrevented) {
      press.onClickPrevented?.();
    } else if (!handled && !openedOnFocus.current && canPress(event)) {
      if (focusTarget && targetType === 'button') {
        event.currentTarget.focus();
      } else if (focusTarget && onPress && fieldRef) {
        getField(event)?.focus({ preventScroll: true });
      }
      if (!openedOnFocus.current) {
        onPress?.(undefined, event);
      }
    }

    openedOnFocus.current = false;
    handlers?.onClick?.(event);
  };

  const handleFocus = (event: React.FocusEvent<T>) => {
    const target = fieldRef ? event.target : event.currentTarget;
    const field = getField(event);
    const isField = field ? target === field : target.matches('input');
    if (
      !gesture.current?.handled &&
      !isNestedButton(event) &&
      (!fieldRef || isField) &&
      !isDisabled(event.currentTarget) &&
      !target.matches(disabledSelector) &&
      (shouldOpenOnFocus?.(event) ?? true)
    ) {
      if (gesture.current) {
        gesture.current.handled = true;
      } else {
        openedOnFocus.current = true;
        window.setTimeout(() => {
          openedOnFocus.current = false;
        }, 0);
      }
      openOnFocus?.();
    }
    handlers?.onFocus?.(event);
  };

  return {
    ...(openOnFocus && { onFocus: handleFocus }),
    ...(onPress && {
      onMouseDown: handleMouseDown,
      onPointerDown: handlePointerDown,
      onPointerUp: handlers?.onPointerUp,
      onPointerCancel: handlers?.onPointerCancel,
    }),
    onClick: handleClick,
  };
}
