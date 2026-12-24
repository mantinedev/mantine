import { useEffect, useRef } from 'react';
import type { ComboboxStore } from '../use-combobox/use-combobox';

interface UseComboboxPressInput<T extends HTMLElement> {
  store: ComboboxStore;
  disabled?: boolean;
  targetType?: 'input' | 'button';
  toggleOnPress?: boolean;
  openOnPress?: boolean;
  openOnFocus?: boolean;
  fieldRef?: React.RefObject<HTMLElement | null>;
  handlers?: React.HTMLAttributes<T>;
}

interface PressGesture {
  handled: boolean;
  released: boolean;
  controller: AbortController;
}

function trackPress<T extends HTMLElement>(
  event: React.PointerEvent<T>,
  gesture: React.RefObject<PressGesture | null>,
  handled: boolean
) {
  const { currentTarget, pointerId, button } = event;
  const ownerDocument = currentTarget.ownerDocument;
  const controller = new AbortController();
  const options = { capture: true, signal: controller.signal };
  const current = { handled, released: false, controller };
  gesture.current = current;

  const reset = () => {
    controller.abort();
    gesture.current = null;
  };

  const end = (release: PointerEvent) => {
    if (release.pointerId !== pointerId) {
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

  ownerDocument.addEventListener('pointerup', end, options);
  ownerDocument.addEventListener('pointercancel', end, options);
  ownerDocument.addEventListener('pointerdown', reset, options);
}

export function useComboboxPress<T extends HTMLElement>({
  store,
  disabled,
  targetType,
  toggleOnPress,
  openOnPress,
  openOnFocus,
  fieldRef,
  handlers,
}: UseComboboxPressInput<T>) {
  const gesture = useRef<PressGesture | null>(null);
  const openedOnFocus = useRef(false);
  const press = openOnPress ? store.openDropdown : toggleOnPress ? store.toggleDropdown : undefined;

  useEffect(() => () => gesture.current?.controller.abort(), []);

  const disabledSelector = ':disabled, [data-disabled], [aria-disabled="true"]';
  const isDisabled = (target: HTMLElement) =>
    disabled || target.matches(disabledSelector) || fieldRef?.current?.matches(disabledSelector);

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
    !isDisabled(event.currentTarget);

  const handlePointerDown = (event: React.PointerEvent<T>) => {
    handlers?.onPointerDown?.(event);
    const isMouse = event.pointerType === 'mouse';
    const allowed = canPress(event);
    openedOnFocus.current = false;
    trackPress(event, gesture, isMouse || !allowed);
    if (isMouse && allowed) {
      const target = fieldRef?.current || event.currentTarget;
      if (
        targetType === 'button' ||
        event.target !== target ||
        !target.matches('input, textarea')
      ) {
        target.focus({ preventScroll: true });
      }
      press?.('mouse');
    }
  };

  const handleMouseDown = (event: React.MouseEvent<T>) => {
    handlers?.onMouseDown?.(event);
    if (
      (targetType === 'button' || (fieldRef && event.target !== fieldRef.current)) &&
      gesture.current?.handled &&
      canPress(event)
    ) {
      event.preventDefault();
    }
  };

  const handleClick = (event: React.MouseEvent<T>) => {
    const handled = gesture.current?.released && gesture.current.handled && event.detail !== 0;
    gesture.current?.controller.abort();
    gesture.current = null;
    if (!event.isTrusted && event.detail === 0) {
      openedOnFocus.current = false;
    }

    if (!handled && !openedOnFocus.current && canPress(event)) {
      if (targetType === 'button') {
        event.currentTarget.focus();
      } else if (press && fieldRef) {
        fieldRef.current?.focus({ preventScroll: true });
      }
      if (!openedOnFocus.current) {
        press?.();
      }
    }

    openedOnFocus.current = false;
    handlers?.onClick?.(event);
  };

  const handleFocus = (event: React.FocusEvent<T>) => {
    const target = fieldRef ? event.target : event.currentTarget;
    const isField = fieldRef?.current ? target === fieldRef.current : target.matches('input');
    if (
      !gesture.current?.handled &&
      !isNestedButton(event) &&
      (!fieldRef || isField) &&
      !isDisabled(event.currentTarget) &&
      !target.matches(disabledSelector) &&
      !store.isDropdownOpened()
    ) {
      if (gesture.current) {
        gesture.current.handled = true;
      } else {
        openedOnFocus.current = true;
        window.setTimeout(() => {
          openedOnFocus.current = false;
        }, 0);
      }
      store.openDropdown();
    }
    handlers?.onFocus?.(event);
  };

  return {
    ...(openOnFocus && { onFocus: handleFocus }),
    ...(press && {
      onMouseDown: handleMouseDown,
      onPointerDown: handlePointerDown,
      onPointerUp: handlers?.onPointerUp,
      onPointerCancel: handlers?.onPointerCancel,
    }),
    onClick: handleClick,
  };
}
