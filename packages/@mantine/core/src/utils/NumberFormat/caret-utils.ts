import { clamp } from '@mantine/hooks';
import type { IsCharacterSame } from './types';

export function setCaretPosition(el: HTMLInputElement, caretPos: number) {
  el.focus();
  el.setSelectionRange(caretPos, caretPos);
}
export function findChangeRange(prevValue: string, newValue: string) {
  let i = 0,
    j = 0;
  const prevLength = prevValue.length;
  const newLength = newValue.length;
  while (prevValue[i] === newValue[i] && i < prevLength) {
    i++;
  }

  while (
    prevValue[prevLength - 1 - j] === newValue[newLength - 1 - j] &&
    newLength - j > i &&
    prevLength - j > i
  ) {
    j++;
  }

  return {
    from: { start: i, end: prevLength - j },
    to: { start: i, end: newLength - j },
  };
}

export const findChangedRangeFromCaretPositions = (
  lastCaretPositions: { selectionStart: number; selectionEnd: number },
  currentCaretPosition: number
) => {
  const startPosition = Math.min(lastCaretPositions.selectionStart, currentCaretPosition);
  return {
    from: { start: startPosition, end: lastCaretPositions.selectionEnd },
    to: { start: startPosition, end: currentCaretPosition },
  };
};
export function getInputCaretPosition(el: HTMLInputElement) {
  return Math.max(el.selectionStart as number, el.selectionEnd as number);
}
export function getCaretPosition(
  newFormattedValue: string,
  lastFormattedValue: string,
  inputValue: string,
  inputCaret: number,
  boundary: boolean[],
  isValidInputCharacter: (char: string) => boolean,

  isCharacterSame: IsCharacterSame
) {
  const firstAllowedPosition = boundary.findIndex((b) => b);
  const prefixFormat = newFormattedValue.slice(0, firstAllowedPosition);
  const addPrefix = !lastFormattedValue && !inputValue.startsWith(prefixFormat);
  const curValue = addPrefix ? prefixFormat + inputValue : inputValue;
  const curCaretPos = addPrefix ? inputCaret + prefixFormat.length : inputCaret;
  const { to } = findChangeRange(addPrefix ? prefixFormat : lastFormattedValue, curValue);

  const curValLn = curValue.length;
  const formattedValueLn = newFormattedValue.length;

  const addedIndexMap: { [key: number]: boolean } = {};
  const indexMap = new Array(curValLn);

  for (let i = 0; i < curValLn; i++) {
    indexMap[i] = -1;
    for (let j = 0, jLn = formattedValueLn; j < jLn; j++) {
      const isCharSame = isCharacterSame({
        currentValue: curValue,
        typedRange: to,
        formattedValue: newFormattedValue,
        currentValueIndex: i,
        formattedValueIndex: j,
      });

      if (isCharSame && addedIndexMap[j] !== true) {
        indexMap[i] = j;
        addedIndexMap[j] = true;
        break;
      }
    }
  }

  let pos = curCaretPos;
  while (pos < curValLn && (indexMap[pos] === -1 || !isValidInputCharacter(curValue[pos]))) {
    pos++;
  }

  const endIndex = pos === curValLn || indexMap[pos] === -1 ? formattedValueLn : indexMap[pos];

  pos = curCaretPos - 1;
  while (pos > 0 && indexMap[pos] === -1) {
    pos--;
  }
  const startIndex = pos === -1 || indexMap[pos] === -1 ? 0 : indexMap[pos] + 1;

  if (startIndex > endIndex) {
    return endIndex;
  }

  return curCaretPos - startIndex < endIndex - curCaretPos ? startIndex : endIndex;
}

export function getCaretPosInBoundary(
  value: string,
  position: number,
  boundary: boolean[],
  direction?: string
) {
  const valLn = value.length;

  let caretPos = clamp(position, 0, valLn);

  if (direction === 'left') {
    while (caretPos >= 0 && !boundary[caretPos]) {
      caretPos--;
    }

    if (caretPos === -1) {
      caretPos = boundary.indexOf(true);
    }
  } else {
    while (caretPos <= valLn && !boundary[caretPos]) {
      caretPos++;
    }

    if (caretPos > valLn) {
      caretPos = boundary.lastIndexOf(true);
    }
  }

  if (caretPos === -1) {
    caretPos = valLn;
  }

  return caretPos;
}
