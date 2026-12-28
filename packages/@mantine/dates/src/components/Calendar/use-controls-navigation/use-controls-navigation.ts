import { useRef } from 'react';
import { useDirection } from '@mantine/core';
import { usePendingControlFocus } from '../../../hooks';
import { CalendarLevel, DateStringValue, DayOfWeek } from '../../../types';
import { ControlEdgeCrossPayload, handleControlKeyDown } from '../../../utils';
import type { CalendarNavigation } from '../Calendar.context';
import { shiftCalendarDate } from '../shift-calendar-date/shift-calendar-date';
import { useDaysNavigation } from '../use-days-navigation/use-days-navigation';

interface UseControlsNavigationInput {
  level: CalendarLevel;
  yearBody: 'months' | 'quarters';
  date: DateStringValue;
  numberOfColumns: number;
  columnsToScroll?: number;
  firstDayOfWeek: DayOfWeek;
  consistentWeeks: boolean;
  minDate: DateStringValue | undefined;
  maxDate: DateStringValue | undefined;
  previousDisabled: boolean;
  nextDisabled: boolean;
  isReadOnlyShortcut?: (event: React.KeyboardEvent<HTMLButtonElement>) => boolean;
  onPrevious?: () => void;
  onNext?: () => void;
}

type ControlsRef = React.RefObject<HTMLButtonElement[][][]>;

function assignControl(
  ref: ControlsRef,
  levelIndex: number,
  rowIndex: number,
  cellIndex: number,
  node: HTMLButtonElement
) {
  if (!Array.isArray(ref.current[levelIndex])) {
    ref.current[levelIndex] = [];
  }

  if (!Array.isArray(ref.current[levelIndex][rowIndex])) {
    ref.current[levelIndex][rowIndex] = [];
  }

  ref.current[levelIndex][rowIndex][cellIndex] = node;
}

export function useControlsNavigation({
  level,
  yearBody,
  date,
  numberOfColumns,
  columnsToScroll = numberOfColumns,
  firstDayOfWeek,
  consistentWeeks,
  minDate,
  maxDate,
  previousDisabled,
  nextDisabled,
  isReadOnlyShortcut,
  onPrevious,
  onNext,
}: UseControlsNavigationInput): CalendarNavigation & {
  cancelOnBlur: (target: EventTarget) => void;
} {
  const { dir } = useDirection();
  const controlsRef = useRef<HTMLButtonElement[][][]>([]);
  const daysRefs = useRef<HTMLButtonElement[][][]>([]);
  const weekControlsRefs = useRef<HTMLButtonElement[][][]>([]);

  const gridKey = `${level}-${yearBody}-${numberOfColumns}`;
  const gridKeyRef = useRef(gridKey);

  if (gridKeyRef.current !== gridKey) {
    gridKeyRef.current = gridKey;
    controlsRef.current = [];
    daysRefs.current = [];
    weekControlsRefs.current = [];
  }

  const pageKey = `${gridKey}-${columnsToScroll}-${dir}`;
  const controls = usePendingControlFocus({
    controlsRef,
    period: date,
    gridKey: pageKey,
  });

  const days = useDaysNavigation({
    month: date,
    dir,
    numberOfColumns,
    columnsToScroll,
    gridKey: `${pageKey}-${firstDayOfWeek}-${consistentWeeks}`,
    firstDayOfWeek,
    consistentWeeks,
    daysRefs,
    weekControlsRefs,
    minDate,
    maxDate,
    previousDisabled,
    nextDisabled,
    onPrevious,
    onNext,
  });

  const handleEdgeCross = (
    origin: HTMLButtonElement,
    { edge, direction, cellIndex }: ControlEdgeCrossPayload,
    handler: () => void
  ) => {
    const previous = edge === 'previous';
    const disabled = previous ? previousDisabled : nextDisabled;

    if (disabled) {
      return;
    }

    const edgeIndex = previous ? 'last' : 0;
    let levelIndex: number | 'last' = edgeIndex;

    if (
      Number.isInteger(columnsToScroll) &&
      columnsToScroll > 0 &&
      columnsToScroll < numberOfColumns
    ) {
      levelIndex = previous ? columnsToScroll - 1 : numberOfColumns - columnsToScroll;
    }

    const years = level === 'decade' ? 10 : 1;
    const nextPeriod = shiftCalendarDate(date, previous ? -years : years, 'year', columnsToScroll);
    controls.requestFocus(origin, nextPeriod, {
      direction,
      levelIndex,
      cellIndex: direction === 'up' || direction === 'down' ? cellIndex : edgeIndex,
    });
    handler();
  };

  return {
    cancelOnBlur: (target) => {
      controls.cancelOnBlur(target);
      days.cancelOnBlur(target);
    },
    getControlRef: (levelIndex, rowIndex, cellIndex, node) =>
      assignControl(controlsRef, levelIndex, rowIndex, cellIndex, node),
    onControlKeyDown: (levelIndex, event, payload) => {
      if (isReadOnlyShortcut?.(event)) {
        return;
      }

      let shouldPreventDefault = false;
      const deferPreventDefault = () => {
        shouldPreventDefault = true;
      };

      handleControlKeyDown({
        levelIndex,
        rowIndex: payload.rowIndex,
        cellIndex: payload.cellIndex,
        event: onPrevious && onNext ? event : { ...event, preventDefault: deferPreventDefault },
        dir,
        controlsRef,
        onEdgeCross: (crossing) => {
          const handler = crossing.edge === 'previous' ? onPrevious : onNext;
          if (handler) {
            handleEdgeCross(event.currentTarget, crossing, handler);
          } else {
            shouldPreventDefault = false;
          }
        },
      });

      if (shouldPreventDefault) {
        event.preventDefault();
      }
    },
    getDayRef: (levelIndex, rowIndex, cellIndex, node) =>
      assignControl(daysRefs, levelIndex, rowIndex, cellIndex, node),
    onDayKeyDown: days.handleDayKeyDown,
    getWeekControlRef: (levelIndex, rowIndex, node) => {
      if (!Array.isArray(weekControlsRefs.current[levelIndex])) {
        weekControlsRefs.current[levelIndex] = [];
      }

      weekControlsRefs.current[levelIndex][rowIndex] = [node];
    },
    onWeekControlKeyDown: days.handleWeekControlKeyDown,
    preserveDayFocusOnShift: days.preserveFocusOnShift,
  };
}
