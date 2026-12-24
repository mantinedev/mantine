import { useRef } from 'react';
import { useForceUpdate, useIsomorphicEffect } from '@mantine/hooks';
import { noop } from '../../core';
import { setCaretPosition } from './caret-utils';
import {
  format,
  removeFormatting,
  splitFormatProps,
  getCaretBoundary,
  getNumberFormatValues,
} from './format';
import { fixLeadingZero, roundToPrecision, charIsNumber } from './format-utils';
import { NumberFormatInput } from './NumberFormatInput';
import type { NumericFormatProps, IsCharacterSame, ChangeMeta, InputAttributes } from './types';

export function NumericFormat(props: NumericFormatProps) {
  const { options, rest } = splitFormatProps(props);
  const {
    allowLeadingZeros,
    onKeyDown = noop,
    onBlur = noop,
    value,
    valueIsNumericString,
    onValueChange = noop,
    ...restProps
  } = rest;
  const {
    decimalSeparator,
    allowedDecimalSeparators,
    allowNegative,
    thousandSeparator,
    decimalScale,
    fixedDecimalScale,
    prefix,
  } = options;
  const _format = (numStr: string) => format(numStr, options);
  const _removeFormatting = (inputValue: string, changeMeta?: ChangeMeta) =>
    removeFormatting(inputValue, changeMeta, options);
  const reconcile = useForceUpdate();
  const rawEdits = useRef<{ accepted?: string; proposed?: string }>({});
  const isRawEdit =
    typeof value === 'string' &&
    (value === rawEdits.current.proposed || value === rawEdits.current.accepted);
  useIsomorphicEffect(() => {
    rawEdits.current = { accepted: isRawEdit ? value : undefined };
  });

  const { numAsString, formattedValue, normalized } = getNumberFormatValues(
    value,
    options,
    valueIsNumericString ?? (isRawEdit || undefined)
  );
  const _onKeyDown: InputAttributes['onKeyDown'] = (e) => {
    const el = e.target as HTMLInputElement;
    const { key } = e;
    const selectionStart = el.selectionStart ?? 0;
    const selectionEnd = el.selectionEnd ?? 0;
    const value = el.value;

    if (
      (key === 'Backspace' || key === 'Delete') &&
      selectionEnd < prefix.length &&
      value !== '-'
    ) {
      e.preventDefault();
      return;
    }

    if (selectionStart !== selectionEnd) {
      onKeyDown(e);
      return;
    }

    if (
      key === 'Backspace' &&
      value[0] === '-' &&
      selectionStart === prefix.length + 1 &&
      allowNegative
    ) {
      setCaretPosition(el, 1);
    }

    if (decimalScale && fixedDecimalScale) {
      if (key === 'Backspace' && value[selectionStart - 1] === decimalSeparator) {
        setCaretPosition(el, selectionStart - 1);
        e.preventDefault();
      } else if (key === 'Delete' && value[selectionStart] === decimalSeparator) {
        e.preventDefault();
      }
    }

    if (allowedDecimalSeparators?.includes(key) && value[selectionStart] === decimalSeparator) {
      setCaretPosition(el, selectionStart + 1);
    }

    if (key === 'Backspace' && value[selectionStart - 1] === thousandSeparator) {
      setCaretPosition(el, selectionStart - 1);
    }

    if (key === 'Delete' && value[selectionStart] === thousandSeparator) {
      setCaretPosition(el, selectionStart + 1);
    }

    onKeyDown(e);
  };

  const _onBlur: InputAttributes['onBlur'] = (e) => {
    let _value = numAsString;

    if (!_value.match(/\d/g)) {
      _value = '';
    }

    if (!allowLeadingZeros) {
      _value = fixLeadingZero(_value);
    }

    if (fixedDecimalScale && decimalScale) {
      _value = roundToPrecision(_value, decimalScale, fixedDecimalScale);
    }

    if (_value !== numAsString) {
      const formattedValue = _format(_value);
      onValueChange(
        {
          formattedValue,
          value: _value,
          floatValue: parseFloat(_value),
        },
        {
          event: e,
          source: 'event',
        }
      );
    }

    onBlur(e);
  };

  const isValidInputCharacter = (inputChar: string) => {
    if (inputChar === decimalSeparator) {
      return true;
    }
    return charIsNumber(inputChar);
  };

  const isCharacterSame: IsCharacterSame = ({
    currentValue,
    typedRange: to,
    formattedValue,
    currentValueIndex,
    formattedValueIndex,
  }) => {
    const curChar = currentValue[currentValueIndex];
    const newChar = formattedValue[formattedValueIndex];

    const getDecimalSeparatorIndex = (value: string) => {
      return _removeFormatting(value).indexOf('.') + prefix.length;
    };

    if (
      value === 0 &&
      fixedDecimalScale &&
      decimalScale &&
      currentValue[to.start] === decimalSeparator &&
      getDecimalSeparatorIndex(currentValue) < currentValueIndex &&
      getDecimalSeparatorIndex(formattedValue) > formattedValueIndex
    ) {
      return false;
    }

    if (
      currentValueIndex >= to.start &&
      currentValueIndex < to.end &&
      allowedDecimalSeparators &&
      allowedDecimalSeparators.includes(curChar) &&
      newChar === decimalSeparator
    ) {
      return true;
    }

    return curChar === newChar;
  };
  return (
    <NumberFormatInput
      {...restProps}
      formattedValue={formattedValue}
      numAsString={normalized}
      isValidInputCharacter={isValidInputCharacter}
      isCharacterSame={isCharacterSame}
      onValueChange={(values, source) => {
        if (source.source === 'event') {
          rawEdits.current.proposed = values.value;
          reconcile();
        }
        onValueChange(values, source);
      }}
      format={_format}
      removeFormatting={_removeFormatting}
      getCaretBoundary={(text) => getCaretBoundary(text, options)}
      onKeyDown={_onKeyDown}
      onBlur={_onBlur}
    />
  );
}
