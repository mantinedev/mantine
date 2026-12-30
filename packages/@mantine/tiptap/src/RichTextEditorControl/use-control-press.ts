import { PopoverProps, useDropdownPress } from '@mantine/core';

export function useControlPress({
  handlers,
  onPress,
  popoverProps,
  capturePointer,
}: {
  handlers: React.DOMAttributes<HTMLButtonElement>;
  onPress: () => void;
  popoverProps?: Partial<PopoverProps>;
  capturePointer?: boolean;
}) {
  return useDropdownPress<HTMLButtonElement>({
    targetType: 'button',
    focusTarget: false,
    disabled: popoverProps?.disabled,
    withOverlay: popoverProps?.withOverlay,
    capturePointer,
    handlers,
    onPress,
  });
}
