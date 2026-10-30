import { useRef } from 'react';
import { clamp, useDidUpdate, useMergedRef } from '@mantine/hooks';
import { padTime } from '../TimePicker/utils/pad-time/pad-time';

interface SpinInputProps extends Omit<React.ComponentProps<'input'>, 'onChange' | 'value'> {
  /** @category state */
  value: number | null;
  /** @category behavior */
  min: number;
  /** @category behavior */
  max: number;
  /** @category state */
  onChange: (value: number | null) => void;
  /** @category behavior */
  step: number;
  /** @category behavior */
  onNextInput?: () => void;
  /** @category behavior */
  onPreviousInput?: () => void;
  /** @category behavior */
  allowTemporaryZero?: boolean;
  /** @category appearance */
  placeholder?: string;
  /** @category behavior */
  disableAutoAdvance?: boolean;
  /** @category appearance */
  padValue?: (value: number) => string;
  /** @category behavior */
  maxDigits?: number;
  /** @category appearance */
  sizerProps?: React.ComponentProps<'span'>;
  /** @category appearance */
  sizerDigits?: number;
}

const getMaxDigit = (max: number) => Number(max.toFixed(0)[0]);

export function SpinInput({
  value,
  min,
  max,
  onChange,
  step,
  onNextInput,
  onPreviousInput,
  onFocus,
  onKeyDown,
  onClick,
  onMouseDown,
  onMouseUp,
  readOnly,
  allowTemporaryZero = false,
  placeholder = '--',
  disableAutoAdvance = false,
  padValue,
  maxDigits,
  sizerProps,
  sizerDigits = maxDigits ?? 2,
  ref,
  ...others
}: SpinInputProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const mergedRef = useMergedRef(inputRef, ref);
  const emittedValueRef = useRef<number | null | undefined>(undefined);
  const hasMax = Number.isFinite(max);
  const maxDigit = hasMax ? getMaxDigit(max) : Infinity;
  const arrowsMax = hasMax ? max + 1 - step : max;

  const displayValue = value === null ? '' : (padValue || padTime)(value);
  const minDigitsValue = '0'.repeat(sizerDigits);
  const sizerValue = displayValue.length > minDigitsValue.length ? displayValue : minDigitsValue;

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
        parsedValue = next > max ? digit : next;
      }

      const clampedValue =
        allowTemporaryZero && parsedValue === 0 && min > 0 ? 0 : clamp(parsedValue, min, max);

      emitChange(clampedValue);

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

    if (event.key === '0') {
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
      const newValue = value === null ? min : Math.max(value, clamp(value + step, min, arrowsMax));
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
    <span {...sizerProps} data-placeholder={placeholder} data-value={sizerValue}>
      <input
        ref={mergedRef}
        type="text"
        // eslint-disable-next-line jsx-a11y/no-redundant-roles -- input type="text" has implicit role textbox, not spinbutton; the role is required here because this text input acts as a spinbutton
        role="spinbutton"
        aria-valuemin={min}
        aria-valuemax={hasMax ? max : undefined}
        aria-valuenow={value === null ? undefined : value}
        aria-valuetext={value === null ? undefined : displayValue}
        readOnly={readOnly}
        data-empty={value === null || undefined}
        inputMode="numeric"
        placeholder={placeholder}
        value={displayValue}
        onChange={(event) => handleChange(event.currentTarget.value)}
        onKeyDown={(event) => {
          handleKeyDown(event);
          onKeyDown?.(event);
        }}
        onFocus={(event) => {
          event.currentTarget.select();
          onFocus?.(event);
        }}
        onClick={(event) => {
          event.stopPropagation();
          const { selectionStart, selectionEnd, value: inputValue } = event.currentTarget;
          if (selectionStart !== 0 || selectionEnd !== inputValue.length) {
            event.currentTarget.select();
          }
          onClick?.(event);
        }}
        onMouseDown={(event) => {
          event.stopPropagation();
          onMouseDown?.(event);
        }}
        onMouseUp={(event) => {
          event.preventDefault();
          onMouseUp?.(event);
        }}
        {...others}
      />
    </span>
  );
}

SpinInput.displayName = '@mantine/dates/SpinInput';
