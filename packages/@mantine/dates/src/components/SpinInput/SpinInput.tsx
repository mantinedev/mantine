import { useRef } from 'react';
import { clamp, useDidUpdate, useMergedRef } from '@mantine/hooks';
import { padTime } from '../TimePicker/utils/pad-time/pad-time';

interface SpinInputProps extends Omit<React.ComponentProps<'input'>, 'onChange' | 'value'> {
  value: number | null;
  min: number;
  max: number;
  inputMax?: number;
  onChange: (value: number | null) => void;
  onTypedChange?: (value: number) => void;
  focusable: boolean;
  step: number;
  onNextInput?: () => void;
  onPreviousInput?: () => void;
  allowTemporaryZero?: boolean;
  placeholder?: string;
  disableAutoAdvance?: boolean;
  padValue?: (value: number) => string;
  maxDigits?: number;
}

const getMaxDigit = (max: number) => Number(max.toFixed(0)[0]);

export function SpinInput({
  value,
  min,
  max,
  inputMax = max,
  onChange,
  onTypedChange,
  focusable,
  step,
  onNextInput,
  onPreviousInput,
  onFocus,
  readOnly,
  allowTemporaryZero = false,
  placeholder = '--',
  disableAutoAdvance = false,
  padValue,
  maxDigits,
  ref,
  ...others
}: SpinInputProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const mergedRef = useMergedRef(inputRef, ref);
  const emittedValueRef = useRef<number | null | undefined>(undefined);
  const hasMax = Number.isFinite(max);
  const maxDigit = Number.isFinite(inputMax) ? getMaxDigit(inputMax) : Infinity;
  const arrowsMax = hasMax ? max + 1 - step : max;

  const emitChange = (newValue: number | null) => {
    emittedValueRef.current = newValue;
    onChange(newValue);
  };

  const selectOnExternalChange = () => {
    const isExternalChange = value !== emittedValueRef.current;
    emittedValueRef.current = undefined;

    if (isExternalChange && document.activeElement === inputRef.current) {
      inputRef.current?.select();
    }
  };

  useDidUpdate(selectOnExternalChange, [value]);

  const handleChange = (value: string) => {
    if (readOnly) {
      return;
    }

    const clearValue = value.replace(/\D/g, '');
    if (clearValue !== '') {
      let parsedValue = 0;
      for (let i = 0; i < clearValue.length; i += 1) {
        const digit = clearValue.charCodeAt(i) - 48;
        const next = parsedValue * 10 + digit;
        parsedValue = next > inputMax ? digit : next;
      }

      const clampedValue =
        allowTemporaryZero && parsedValue === 0 && min > 0 ? 0 : clamp(parsedValue, min, inputMax);

      emittedValueRef.current = clampedValue;
      (onTypedChange ?? onChange)(clampedValue);

      if (maxDigits && clearValue.length >= maxDigits) {
        onNextInput?.();
      } else if (!disableAutoAdvance && (clampedValue > maxDigit || value.startsWith('00'))) {
        onNextInput?.();
      }
    }
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (readOnly) {
      return;
    }

    if (event.key === '0' || event.key === 'Num0') {
      const { selectionStart, selectionEnd, value: inputValue } = event.currentTarget;
      const isEntireValueSelected =
        inputValue.length > 0 && selectionStart === 0 && selectionEnd === inputValue.length;

      if (value === 0 && !isEntireValueSelected) {
        event.preventDefault();
        onNextInput?.();
      }
    }

    if (event.key === 'Home') {
      event.preventDefault();
      emitChange(min);
    }

    if (event.key === 'End' && hasMax) {
      event.preventDefault();
      emitChange(max);
    }

    if (event.key === 'Backspace' || event.key === 'Delete') {
      event.preventDefault();

      if (value !== null) {
        emitChange(null);
      } else {
        onPreviousInput?.();
      }
    }

    if (event.key === 'ArrowRight') {
      event.preventDefault();
      onNextInput?.();
    }

    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      onPreviousInput?.();
    }

    if (event.key === 'ArrowUp') {
      event.preventDefault();
      const newValue = value === null ? min : clamp(value + step, min, arrowsMax);
      emitChange(newValue);
    }

    if (event.key === 'ArrowDown') {
      event.preventDefault();
      const fallback = hasMax ? arrowsMax : min;
      const newValue = value === null ? fallback : clamp(value - step, min, arrowsMax);
      emitChange(newValue);
    }
  };

  return (
    <input
      ref={mergedRef}
      type="text"
      // eslint-disable-next-line jsx-a11y/no-redundant-roles -- input type="text" has implicit role textbox, not spinbutton; the role is required here because this text input acts as a spinbutton
      role="spinbutton"
      aria-valuemin={min}
      aria-valuemax={hasMax ? max : undefined}
      aria-valuenow={value === null ? 0 : value}
      aria-invalid={(inputMax > max && value !== null && value > max) || undefined}
      data-empty={value === null || undefined}
      inputMode="numeric"
      placeholder={placeholder}
      value={value === null ? '' : (padValue || padTime)(value)}
      onChange={(event) => handleChange(event.currentTarget.value)}
      onKeyDown={handleKeyDown}
      onFocus={(event) => {
        event.currentTarget.select();
        onFocus?.(event);
      }}
      onClick={(event) => {
        event.stopPropagation();
        event.currentTarget.select();
      }}
      onMouseDown={(event) => event.stopPropagation()}
      {...others}
    />
  );
}

SpinInput.displayName = '@mantine/dates/SpinInput';
