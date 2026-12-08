import { useEffect, useRef } from 'react';
import { useIsomorphicEffect } from '@mantine/hooks';
import { noop } from '../../core';
import {
  findChangeRange,
  findChangedRangeFromCaretPositions,
  getCaretPosition,
  getCaretPosInBoundary,
  getInputCaretPosition,
  setCaretPosition,
} from './caret-utils';
import type { NumberFormatInputProps } from './types';

export function NumberFormatInput({
  type = 'text',
  getInputRef,
  format,
  removeFormatting,
  onValueChange = noop,
  isAllowed,
  onChange = noop,
  onKeyDown = noop,
  onMouseUp = noop,
  onFocus = noop,
  onBlur = noop,
  formattedValue,
  numAsString,
  getCaretBoundary,
  isValidInputCharacter,
  isCharacterSame,
  ...otherProps
}: NumberFormatInputProps) {
  const caretPositionBeforeChange = useRef<
    { selectionStart: number; selectionEnd: number } | undefined
  >(undefined);

  const lastUpdatedValue = useRef({ formattedValue, numAsString });
  const committedValue = useRef({ formattedValue, numAsString });

  const focusedElm = useRef<HTMLInputElement | null>(null);

  const timeout = useRef<{
    setCaretTimeout: ReturnType<typeof setTimeout> | undefined;
    focusTimeout: ReturnType<typeof setTimeout> | undefined;
  }>({
    setCaretTimeout: undefined,
    focusTimeout: undefined,
  });

  useEffect(() => {
    return () => {
      clearTimeout(timeout.current.setCaretTimeout);
      clearTimeout(timeout.current.focusTimeout);
    };
  }, []);

  const getValueObject = (formattedValue: string, numAsString: string) => {
    const floatValue = parseFloat(numAsString);

    return {
      formattedValue,
      value: numAsString,
      floatValue: isNaN(floatValue) ? undefined : floatValue,
    };
  };

  const setPatchedCaretPosition = (
    el: HTMLInputElement,
    caretPos: number,
    currentValue: string
  ) => {
    if (el.selectionStart === 0 && el.selectionEnd === el.value.length) {
      return;
    }

    setCaretPosition(el, caretPos);

    clearTimeout(timeout.current.setCaretTimeout);
    timeout.current.setCaretTimeout = setTimeout(() => {
      if (el.value === currentValue && el.selectionStart !== caretPos) {
        setCaretPosition(el, caretPos);
      }
    }, 0);
  };

  const correctCaretPosition = (value: string, caretPos: number, direction?: string) => {
    return getCaretPosInBoundary(value, caretPos, getCaretBoundary(value), direction);
  };

  const getNewCaretPosition = (inputValue: string, newFormattedValue: string, caretPos: number) => {
    const caretBoundary = getCaretBoundary(newFormattedValue);
    let updatedCaretPos = getCaretPosition(
      newFormattedValue,
      formattedValue,
      inputValue,
      caretPos,
      caretBoundary,
      isValidInputCharacter,
      isCharacterSame
    );

    updatedCaretPos = getCaretPosInBoundary(newFormattedValue, updatedCaretPos, caretBoundary);

    return updatedCaretPos;
  };

  const currentCaretPosition = focusedElm.current
    ? getInputCaretPosition(focusedElm.current)
    : undefined;

  useIsomorphicEffect(() => {
    const input = focusedElm.current;
    if (formattedValue !== lastUpdatedValue.current.formattedValue && input) {
      const caretPos = getNewCaretPosition(
        lastUpdatedValue.current.formattedValue,
        formattedValue,
        currentCaretPosition ?? 0
      );

      input.value = formattedValue;
      setPatchedCaretPosition(input, caretPos, formattedValue);
    }
    const previous = committedValue.current;
    const reported = lastUpdatedValue.current;
    committedValue.current = { formattedValue, numAsString };
    lastUpdatedValue.current = committedValue.current;
    if (
      (formattedValue !== previous.formattedValue || numAsString !== previous.numAsString) &&
      (formattedValue !== reported.formattedValue || numAsString !== reported.numAsString)
    ) {
      onValueChange(getValueObject(formattedValue, numAsString), { source: 'prop' });
    }
  });

  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const input = event.currentTarget;
    const inputValue = input.value;

    const changeRange = caretPositionBeforeChange.current
      ? findChangedRangeFromCaretPositions(
          caretPositionBeforeChange.current,
          input.selectionEnd ?? 0
        )
      : findChangeRange(formattedValue, inputValue);

    const changeMeta = {
      ...changeRange,
      lastValue: formattedValue,
    };
    caretPositionBeforeChange.current = undefined;
    const candidate = format(removeFormatting(inputValue, changeMeta));
    const values = getValueObject(candidate, removeFormatting(candidate));
    const allowed = isAllowed?.(values) ?? true;
    const next = allowed ? candidate : formattedValue;
    const caret = getNewCaretPosition(inputValue, next, getInputCaretPosition(input));
    input.value = next;
    setPatchedCaretPosition(input, caret, next);
    if (allowed) {
      if (next !== formattedValue) {
        lastUpdatedValue.current = { formattedValue: next, numAsString: values.value };
        onValueChange(values, { event, source: 'event' });
      }
      onChange(event);
    }
  };

  const setCaretPositionInfoBeforeChange = (el: HTMLInputElement, endOffset: number = 0) => {
    const { selectionStart, selectionEnd } = el;
    caretPositionBeforeChange.current = {
      selectionStart: selectionStart ?? 0,
      selectionEnd: (selectionEnd ?? 0) + endOffset,
    };
  };

  const _onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    const el = e.target as HTMLInputElement;
    const { key } = e;
    const { selectionStart, selectionEnd, value = '' } = el;

    let expectedCaretPosition;

    if (key === 'ArrowLeft' || key === 'Backspace') {
      expectedCaretPosition = Math.max((selectionStart as number) - 1, 0);
    } else if (key === 'ArrowRight') {
      expectedCaretPosition = Math.min((selectionStart as number) + 1, value.length);
    } else if (key === 'Delete') {
      expectedCaretPosition = selectionStart ?? 0;
    }

    let endOffset = 0;
    if (key === 'Delete' && selectionStart === selectionEnd) {
      endOffset = 1;
    }

    const isArrowKey = key === 'ArrowLeft' || key === 'ArrowRight';

    if (expectedCaretPosition === undefined || (selectionStart !== selectionEnd && !isArrowKey)) {
      onKeyDown(e);

      setCaretPositionInfoBeforeChange(el, endOffset);
      return;
    }

    let newCaretPosition = expectedCaretPosition;

    if (isArrowKey) {
      const direction = key === 'ArrowLeft' ? 'left' : 'right';
      newCaretPosition = correctCaretPosition(value, expectedCaretPosition, direction);

      if (newCaretPosition !== expectedCaretPosition) {
        e.preventDefault();
      }
    } else if (key === 'Delete' && !isValidInputCharacter(value[expectedCaretPosition])) {
      newCaretPosition = correctCaretPosition(value, expectedCaretPosition, 'right');
    } else if (key === 'Backspace' && !isValidInputCharacter(value[expectedCaretPosition])) {
      newCaretPosition = correctCaretPosition(value, expectedCaretPosition, 'left');
    }

    if (newCaretPosition !== expectedCaretPosition) {
      setPatchedCaretPosition(el, newCaretPosition, value);
    }

    onKeyDown(e);

    setCaretPositionInfoBeforeChange(el, endOffset);
  };

  const _onMouseUp = (e: React.MouseEvent<HTMLInputElement>) => {
    const el = e.target as HTMLInputElement;

    const correctCaretPositionIfRequired = () => {
      if (el !== focusedElm.current) {
        return;
      }
      const { selectionStart, selectionEnd, value = '' } = el;
      if (selectionStart === selectionEnd) {
        const caretPosition = correctCaretPosition(value, selectionStart as number);
        if (caretPosition !== selectionStart) {
          setPatchedCaretPosition(el, caretPosition, value);
        }
      }
    };

    correctCaretPositionIfRequired();

    requestAnimationFrame(() => {
      correctCaretPositionIfRequired();
    });

    onMouseUp(e);
    setCaretPositionInfoBeforeChange(el);
  };

  const _onFocus = (e: React.FocusEvent<HTMLInputElement>) => {
    const el = e.target;
    const currentTarget = e.currentTarget;
    focusedElm.current = el;

    timeout.current.focusTimeout = setTimeout(() => {
      const { selectionStart, selectionEnd, value = '' } = el;

      const caretPosition = correctCaretPosition(value, selectionStart as number);

      if (
        caretPosition !== selectionStart &&
        !(selectionStart === 0 && selectionEnd === value.length)
      ) {
        setPatchedCaretPosition(el, caretPosition, value);
      }

      onFocus({ ...e, currentTarget });
    }, 0);
  };

  const _onBlur = (e: React.FocusEvent<HTMLInputElement>) => {
    focusedElm.current = null;
    clearTimeout(timeout.current.focusTimeout);
    clearTimeout(timeout.current.setCaretTimeout);
    onBlur(e);
  };

  return (
    <input
      {...otherProps}
      type={type}
      value={formattedValue}
      onChange={handleChange}
      onKeyDown={_onKeyDown}
      onMouseUp={_onMouseUp}
      onFocus={_onFocus}
      onBlur={_onBlur}
      ref={getInputRef}
    />
  );
}
