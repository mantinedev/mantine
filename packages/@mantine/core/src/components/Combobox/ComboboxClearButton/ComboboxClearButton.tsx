import { use } from 'react';
import { ElementProps } from '../../../core';
import { Input, InputClearButtonProps } from '../../Input';
import { ComboboxProvider } from '../Combobox.context';

export interface ComboboxClearButtonProps extends InputClearButtonProps, ElementProps<'button'> {
  onClear: () => void;
}

export function ComboboxClearButton({
  onMouseDown,
  onClick,
  onClear,
  ...others
}: ComboboxClearButtonProps) {
  const ctx = use(ComboboxProvider);

  return (
    <Input.ClearButton
      tabIndex={-1}
      aria-label="Clear value"
      {...others}
      onMouseDown={(event) => {
        event.preventDefault();
        onMouseDown?.(event);
      }}
      onClick={(event) => {
        onClear();
        onClick?.(event);
        if (event.currentTarget.matches(':focus')) {
          ctx?.store.targetRef.current?.focus({ preventScroll: true });
        }
      }}
    />
  );
}

ComboboxClearButton.displayName = '@mantine/core/ComboboxClearButton';
