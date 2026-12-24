import { useCallback, useEffect, useRef, useSyncExternalStore } from 'react';
import { usePopoverContext } from '../../Popover/Popover.context';
import { useComboboxContext } from '../Combobox.context';
import { ComboboxStore } from '../use-combobox/use-combobox';
import { isVirtualizedComboboxStore } from '../use-combobox/use-virtualized-combobox';
import { getNavigationItems } from '../use-combobox/virtual-options';

const TYPEAHEAD_TIMEOUT = 500;
const LEADING_NON_ALPHANUMERIC = /^[^\p{L}\p{N}]+/u;

function selectOptionByText(store: ComboboxStore, text: string) {
  if (isVirtualizedComboboxStore(store)) {
    return;
  }

  const {
    totalOptionsCount: count,
    getLabel,
    isOptionDisabled,
  } = getNavigationItems(store.targetRef, store.getListId());

  if (count === 0) {
    return;
  }

  const query = text.toLowerCase();
  const isRepeatedChar = query.split('').every((char) => char === query[0]);
  const search = isRepeatedChar ? query[0] : query;
  const currentIndex = store.getSelectedOptionIndex();
  const startIndex = isRepeatedChar ? currentIndex + 1 : Math.max(currentIndex, 0);

  for (let i = 0; i < count; i += 1) {
    const index = (startIndex + i) % count;
    const itemText = getLabel(index).trim().toLowerCase();
    const strippedText = itemText.replace(LEADING_NON_ALPHANUMERIC, '');

    if (
      !isOptionDisabled(index) &&
      (itemText.startsWith(search) || strippedText.startsWith(search))
    ) {
      store.selectOption(index);
      return;
    }
  }
}

function isPrintableKey(event: React.KeyboardEvent) {
  return event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey;
}

interface UseComboboxTargetPropsInput {
  targetType: 'input' | 'button' | undefined;
  toggleOnPress?: boolean;
  withAriaAttributes: boolean | undefined;
  withKeyboardNavigation: boolean | undefined;
  withExpandedAttribute: boolean | undefined;
  onKeyDown: React.KeyboardEventHandler<HTMLInputElement> | undefined;
  onMouseDown?: React.MouseEventHandler<HTMLInputElement>;
  onPointerDown?: React.PointerEventHandler<HTMLInputElement>;
  onPointerUp?: React.PointerEventHandler<HTMLInputElement>;
  onPointerCancel?: React.PointerEventHandler<HTMLInputElement>;
  onClick: React.MouseEventHandler<HTMLInputElement> | undefined;
  autoComplete: string | undefined;
  readOnly?: boolean;
}

export function useComboboxTargetProps({
  onKeyDown,
  onMouseDown,
  onPointerDown,
  onPointerUp,
  onPointerCancel,
  onClick,
  withKeyboardNavigation,
  withAriaAttributes,
  withExpandedAttribute,
  targetType,
  toggleOnPress,
  autoComplete,
  readOnly,
}: UseComboboxTargetPropsInput) {
  const ctx = useComboboxContext();
  const popover = usePopoverContext();
  const selectedOptionId = useSyncExternalStore(
    ctx.store.subscribeToSelectedOptionId,
    ctx.store.getSelectedOptionId,
    () => null
  );
  const typeahead = useRef('');
  const typeaheadTimeout = useRef(-1);
  const typeaheadSelectTimeout = useRef(-1);
  const handledPress = useRef<number | 'released' | null>(null);

  const resetTypeahead = useCallback(() => {
    typeahead.current = '';
    window.clearTimeout(typeaheadTimeout.current);
    window.clearTimeout(typeaheadSelectTimeout.current);
  }, []);

  useEffect(() => resetTypeahead, [resetTypeahead]);

  const handleTypeahead = (char: string) => {
    window.clearTimeout(typeaheadTimeout.current);
    typeahead.current += char;
    typeaheadTimeout.current = window.setTimeout(() => {
      typeahead.current = '';
    }, TYPEAHEAD_TIMEOUT);

    const text = typeahead.current;

    if (ctx.store.isDropdownOpened()) {
      selectOptionByText(ctx.store, text);
    } else {
      ctx.store.openDropdown('keyboard');
      window.clearTimeout(typeaheadSelectTimeout.current);
      typeaheadSelectTimeout.current = window.setTimeout(
        () => selectOptionByText(ctx.store, text),
        0
      );
    }
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    onKeyDown?.(event);

    if (ctx.readOnly) {
      return;
    }

    if (withKeyboardNavigation) {
      // Ignore during composition in IME
      if (event.nativeEvent.isComposing) {
        return;
      }

      if (targetType === 'button' && (event.key === 'Backspace' || event.key === 'Delete')) {
        resetTypeahead();
      }

      if (event.nativeEvent.code === 'ArrowDown') {
        event.preventDefault();

        if (!ctx.store.dropdownOpened) {
          ctx.store.openDropdown('keyboard');
          ctx.store.selectActiveOption();
          ctx.store.updateSelectedOptionIndex('selected', { scrollIntoView: true });
        } else {
          ctx.store.selectNextOption();
        }
      }

      if (event.nativeEvent.code === 'ArrowUp') {
        event.preventDefault();

        if (!ctx.store.dropdownOpened) {
          ctx.store.openDropdown('keyboard');
          ctx.store.selectActiveOption();
          ctx.store.updateSelectedOptionIndex('selected', { scrollIntoView: true });
        } else {
          ctx.store.selectPreviousOption();
        }
      }

      if (event.nativeEvent.code === 'Enter' || event.nativeEvent.code === 'NumpadEnter') {
        // This is a workaround for handling differences in behavior of isComposing property in Safari
        // See: https://dninomiya.github.io/form-guide/stop-enter-submit
        // oxlint-disable-next-line typescript/no-deprecated
        if (event.nativeEvent.keyCode === 229) {
          return;
        }

        const selectedOptionIndex = ctx.store.getSelectedOptionIndex();

        if (ctx.store.dropdownOpened && selectedOptionIndex !== -1) {
          event.preventDefault();
          ctx.store.clickSelectedOption();
        } else if (targetType === 'button') {
          event.preventDefault();
          ctx.store.openDropdown('keyboard');
        }
      }

      if (event.key === 'Escape') {
        if (ctx.store.dropdownOpened && popover.getFloatingProps && !popover.escapeKeyBubbles) {
          event.stopPropagation();
        }
        ctx.store.closeDropdown('keyboard');
      }

      if (targetType === 'button' && ctx.store.dropdownOpened) {
        if (event.key === 'Home') {
          event.preventDefault();
          ctx.store.selectFirstOption();
        }

        if (event.key === 'End') {
          event.preventDefault();
          ctx.store.selectLastOption();
        }
      }

      if (event.nativeEvent.code === 'Space' && typeahead.current === '') {
        if (targetType === 'button') {
          event.preventDefault();
          ctx.store.toggleDropdown('keyboard');
        }
      } else if (targetType === 'button' && isPrintableKey(event)) {
        event.preventDefault();
        handleTypeahead(event.key);
      }
    }
  };

  const listId = ctx.store.dropdownOpened ? ctx.listId : null;
  const ariaAttributes = withAriaAttributes
    ? {
        ...(withExpandedAttribute ? { role: 'combobox' as const } : {}),
        'aria-haspopup': 'listbox' as const,
        'aria-expanded': withExpandedAttribute ? !!listId : undefined,
        'aria-controls': listId || undefined,
        'aria-autocomplete':
          withExpandedAttribute && targetType === 'input' && !readOnly
            ? ('list' as const)
            : undefined,
        'aria-activedescendant': listId && selectedOptionId ? selectedOptionId : undefined,
        autoComplete,
        'data-expanded': ctx.store.dropdownOpened || undefined,
        'data-mantine-stop-propagation': ctx.store.dropdownOpened || undefined,
      }
    : {};

  const canToggle = (event: React.MouseEvent<HTMLInputElement>) =>
    !ctx.readOnly &&
    !popover.disabled &&
    !event.defaultPrevented &&
    !event.ctrlKey &&
    event.button === 0 &&
    !event.currentTarget.matches(':disabled, [data-disabled], [aria-disabled="true"]');

  const handlePointerDown = (event: React.PointerEvent<HTMLInputElement>) => {
    onPointerDown?.(event);
    const isMouse = event.pointerType === 'mouse';
    const allowed = canToggle(event);
    handledPress.current = event.button === 0 && (isMouse || !allowed) ? event.pointerId : null;
    if (isMouse && allowed) {
      event.currentTarget.focus({ preventScroll: true });
      ctx.store.toggleDropdown('mouse');
    }
  };

  const handleMouseDown = (event: React.MouseEvent<HTMLInputElement>) => {
    onMouseDown?.(event);
    if (targetType === 'button' && typeof handledPress.current === 'number' && canToggle(event)) {
      event.preventDefault();
    }
  };

  const handlePointerUp = (event: React.PointerEvent<HTMLInputElement>) => {
    if (handledPress.current === event.pointerId) {
      handledPress.current = 'released';
    }
    onPointerUp?.(event);
  };

  const handlePointerCancel = (event: React.PointerEvent<HTMLInputElement>) => {
    handledPress.current = null;
    onPointerCancel?.(event);
  };

  const handleClick = (event: React.MouseEvent<HTMLInputElement>) => {
    const handled = handledPress.current === 'released' && event.detail !== 0;
    handledPress.current = null;

    // Safari does not give keyboard focus to non-text-input elements (including
    // readOnly inputs rendered as buttons) on click, which prevents onKeyDown
    // from firing. Explicitly focus the target when targetType is 'button'.
    if (targetType === 'button' && !handled) {
      event.currentTarget.focus();
    }

    if (toggleOnPress && !handled && canToggle(event)) {
      ctx.store.toggleDropdown();
    }

    onClick?.(event);
  };

  return {
    ...ariaAttributes,
    onKeyDown: handleKeyDown,
    ...(toggleOnPress && {
      onMouseDown: handleMouseDown,
      onPointerDown: handlePointerDown,
      onPointerUp: handlePointerUp,
      onPointerCancel: handlePointerCancel,
    }),
    onClick: handleClick,
  };
}
