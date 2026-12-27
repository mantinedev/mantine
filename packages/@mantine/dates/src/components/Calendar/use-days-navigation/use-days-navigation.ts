import dayjs from 'dayjs';
import { RefObject } from 'react';
import { usePendingPageFocus } from '../../../hooks/use-pending-control-focus/use-pending-page-focus';
import { DateStringValue, DayOfWeek } from '../../../types';
import { getMonthDays } from '../../Month/get-month-days/get-month-days';
import { shiftCalendarDate } from '../shift-calendar-date/shift-calendar-date';

type Direction = 'up' | 'down' | 'left' | 'right';

const STEPS: Record<Direction, number> = { up: -7, down: 7, left: -1, right: 1 };

function getDirection(key: string, dir: 'ltr' | 'rtl'): Direction | null {
  switch (key) {
    case 'ArrowDown':
      return 'down';
    case 'ArrowUp':
      return 'up';
    case 'ArrowRight':
      return dir === 'rtl' ? 'left' : 'right';
    case 'ArrowLeft':
      return dir === 'rtl' ? 'right' : 'left';
    default:
      return null;
  }
}

function addDays(date: DateStringValue, days: number): DateStringValue {
  return dayjs(date).add(days, 'day').format('YYYY-MM-DD');
}

function isFocusable(node: HTMLButtonElement) {
  return !node.disabled && !node.hasAttribute('data-hidden');
}

interface UseDaysNavigationInput {
  month: DateStringValue;
  dir: 'ltr' | 'rtl';
  numberOfColumns: number;
  columnsToScroll: number;
  gridKey: string;
  firstDayOfWeek: DayOfWeek;
  consistentWeeks: boolean;
  daysRefs: RefObject<HTMLButtonElement[][][]>;
  weekControlsRefs: RefObject<HTMLButtonElement[][][]>;
  minDate: DateStringValue | undefined;
  maxDate: DateStringValue | undefined;
  previousDisabled: boolean;
  nextDisabled: boolean;
  onPrevious: (() => void) | undefined;
  onNext: (() => void) | undefined;
}

interface PendingFocus {
  date: DateStringValue;
  step: number;
  weekControls: boolean;
  canRevert: boolean;
}

interface ShiftedWeek {
  column: number;
  start: DateStringValue;
  end: DateStringValue;
}

interface FocusDateInput {
  date: DateStringValue;
  step: number;
  weekControls: boolean;
  event?: React.KeyboardEvent<HTMLButtonElement>;
}

export function useDaysNavigation({
  month,
  dir,
  numberOfColumns,
  columnsToScroll,
  gridKey,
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
}: UseDaysNavigationInput) {
  const getGrids = () =>
    Array.from({ length: numberOfColumns }, (_, index) =>
      getMonthDays({
        month: dayjs(month).add(index, 'months').format('YYYY-MM-DD'),
        firstDayOfWeek,
        consistentWeeks,
      })
    );

  const getRenderedNodes = (
    grids: DateStringValue[][][],
    date: DateStringValue,
    weekControls: boolean
  ) => {
    const nodes: HTMLButtonElement[] = [];

    grids.forEach((rows, levelIndex) => {
      rows.forEach((row, rowIndex) => {
        const cellIndex = weekControls ? (row[0] === date ? 0 : -1) : row.indexOf(date);

        if (cellIndex === -1) {
          return;
        }

        const refs = weekControls ? weekControlsRefs : daysRefs;
        const node = refs.current?.[levelIndex]?.[rowIndex]?.[cellIndex];

        if (node?.isConnected && !node.hasAttribute('data-hidden')) {
          nodes.push(node);
        }
      });
    });

    return nodes;
  };

  const crossPeriod = (origin: HTMLElement, request: PendingFocus) => {
    const { date, step, canRevert } = request;
    const edge = step < 0 ? 'previous' : 'next';
    const handler = edge === 'previous' ? onPrevious : onNext;
    const disabled = edge === 'previous' ? previousDisabled : nextDisabled;

    if (!handler || disabled) {
      return;
    }

    if (canRevert && minDate && dayjs(date).isBefore(minDate, 'day')) {
      return;
    }

    if (canRevert && maxDate && dayjs(date).isAfter(maxDate, 'day')) {
      return;
    }

    const nextMonth = shiftCalendarDate(month, step < 0 ? -1 : 1, 'month', columnsToScroll);
    requestFocus(origin, nextMonth, request);
    handler();
  };

  const focusDate = ({ date, step, weekControls, event }: FocusDateInput) => {
    const grids = getGrids();
    let current = date;

    for (let i = 0; i < 100; i += 1) {
      const nodes = getRenderedNodes(grids, current, weekControls);

      if (nodes.length === 0) {
        if (event && (step < 0 ? onPrevious : onNext)) {
          event.preventDefault();
          crossPeriod(event.currentTarget, { date: current, step, weekControls, canRevert: true });
        }
        return false;
      }

      const enabled = nodes.filter(isFocusable);
      const node = enabled.find((item) => !item.hasAttribute('data-outside')) || enabled[0];

      if (node) {
        event?.preventDefault();
        node.focus();
        return true;
      }

      current = addDays(current, step);
    }

    return false;
  };

  const { requestFocus, cancelOnBlur } = usePendingPageFocus<PendingFocus | ShiftedWeek>({
    period: month,
    gridKey,
    onAccept: (request, owner) => {
      if ('column' in request) {
        const weeks = getGrids()[request.column];
        for (const [index, week] of weeks.entries()) {
          const node = weekControlsRefs.current?.[request.column]?.[index]?.[0];
          if (
            week[6] >= request.start &&
            week[0] <= request.end &&
            node?.isConnected &&
            isFocusable(node)
          ) {
            node.focus();
            break;
          }
        }
        return;
      }

      if (!focusDate(request) && request.canRevert) {
        crossPeriod(owner, {
          date: addDays(request.date, -request.step),
          step: -request.step,
          weekControls: request.weekControls,
          canRevert: false,
        });
      }
    },
  });

  const getFocusedDate = () => {
    const grids = getGrids();

    for (const weekControls of [false, true]) {
      const refs = weekControls ? weekControlsRefs : daysRefs;

      for (let levelIndex = 0; levelIndex < grids.length; levelIndex += 1) {
        for (let rowIndex = 0; rowIndex < grids[levelIndex].length; rowIndex += 1) {
          const row = refs.current?.[levelIndex]?.[rowIndex] || [];
          const cellIndex = row.findIndex(
            (control) =>
              control && (control.getRootNode() as Document | ShadowRoot).activeElement === control
          );

          if (cellIndex !== -1) {
            return {
              origin: row[cellIndex],
              column: levelIndex,
              date: grids[levelIndex][rowIndex][weekControls ? 0 : cellIndex],
              weekControls,
            };
          }
        }
      }
    }

    return null;
  };

  const preserveFocusOnShift = (shift: (date: DateStringValue) => DateStringValue) => {
    const focused = getFocusedDate();

    if (!focused) {
      return;
    }

    if (focused.weekControls) {
      requestFocus(focused.origin, shift(month), {
        column: focused.column,
        start: shift(focused.date),
        end: shift(addDays(focused.date, 6)),
      });
    } else {
      requestFocus(focused.origin, shift(month), {
        date: shift(focused.date),
        step: 1,
        weekControls: false,
        canRevert: false,
      });
    }
  };

  const handleDayKeyDown = (
    event: React.KeyboardEvent<HTMLButtonElement>,
    payload: { date: DateStringValue }
  ) => {
    const direction = getDirection(event.key, dir);

    if (!direction || event.ctrlKey || event.metaKey) {
      return;
    }

    const step = STEPS[direction];
    focusDate({
      date: addDays(payload.date, step),
      step,
      weekControls: false,
      event,
    });
  };

  const handleWeekControlKeyDown = (
    event: React.KeyboardEvent<HTMLButtonElement>,
    payload: { date: DateStringValue }
  ) => {
    const direction = getDirection(event.key, dir);

    if ((direction !== 'up' && direction !== 'down') || event.ctrlKey || event.metaKey) {
      return;
    }

    const step = STEPS[direction];
    focusDate({
      date: addDays(payload.date, step),
      step,
      weekControls: true,
      event,
    });
  };

  return { handleDayKeyDown, handleWeekControlKeyDown, preserveFocusOnShift, cancelOnBlur };
}
