import { useDropdownPress } from '@mantine/core';

interface UseFieldGroupPressInput {
  fieldRef: React.RefObject<HTMLElement | null>;
  dropdownRef: React.RefObject<HTMLElement | null>;
  disabled?: boolean;
  withOverlay?: boolean;
  openDropdown: () => void;
  handlers: Pick<
    React.HTMLAttributes<HTMLDivElement>,
    'onMouseDown' | 'onPointerDown' | 'onClick' | 'onClickCapture' | 'onFocusCapture'
  >;
}

export function useFieldGroupPress({
  fieldRef,
  dropdownRef,
  disabled,
  withOverlay,
  openDropdown,
  handlers,
}: UseFieldGroupPressInput) {
  const pressProps = useDropdownPress<HTMLDivElement>({
    targetType: 'group',
    withOverlay,
    fieldRef,
    onPress: openDropdown,
    openOnFocus: openDropdown,
    shouldOpenOnFocus: (event) => !dropdownRef.current?.contains(event.relatedTarget),
    handlers: {
      onPointerDown: handlers.onPointerDown,
      onClick: handlers.onClickCapture,
      onFocus: handlers.onFocusCapture,
    },
  });

  const onMouseDown = (event: React.MouseEvent<HTMLDivElement>) => {
    event.preventDefault();
    handlers.onMouseDown?.(event);
  };

  if (disabled) {
    return {
      onMouseDown,
      onClick: (event: React.MouseEvent<HTMLDivElement>) => {
        handlers.onClick?.(event);
        fieldRef.current?.focus();
      },
    };
  }

  return {
    onMouseDown,
    onPointerDown: pressProps.onPointerDown,
    onClickCapture: pressProps.onClick,
    onFocusCapture: pressProps.onFocus,
  };
}
