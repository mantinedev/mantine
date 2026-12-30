import { useCallback, useMemo } from 'react';
import { useUncontrolled } from '../use-uncontrolled/use-uncontrolled';

function range(start: number, end: number) {
  const length = end - start + 1;
  return Array.from({ length }, (_, index) => index + start);
}

export const DOTS = 'dots';

export interface UsePaginationOptions {
  /** Page selected on initial render, defaults to 1 or startValue if provided */
  initialPage?: number;

  /** Controlled active page number */
  page?: number;

  /** Total amount of pages */
  total: number;

  /** Siblings amount on left/right side of selected page, defaults to 1 */
  siblings?: number;

  /** Amount of elements visible on left/right edges, defaults to 1  */
  boundaries?: number;

  /** Callback fired after change of each page */
  onChange?: (page: number) => void;

  /** Starting page number, defaults to 1 */
  startValue?: number;
}

export interface UsePaginationReturnValue {
  /** Array of page numbers and dots */
  range: (number | 'dots')[];

  /** Active page number */
  active: number;

  /** Function to set active page */
  setPage: (page: number) => void;

  /** Function to go to next page */
  next: () => void;

  /** Function to go to previous page */
  previous: () => void;

  /** Function to go to first page */
  first: () => void;

  /** Function to go to last page */
  last: () => void;
}

export function usePagination({
  total,
  siblings = 1,
  boundaries = 1,
  page,
  initialPage,
  onChange,
  startValue = 1,
}: UsePaginationOptions): UsePaginationReturnValue {
  const _startValue = Math.max(Math.trunc(startValue), 1);
  const _endValue = Math.max(Math.trunc(total), _startValue);
  const _total = _endValue - _startValue + 1;
  const _initialPage = initialPage ?? _startValue;
  const _siblings = Number.isFinite(siblings) ? Math.max(Math.trunc(siblings), 0) : 1;
  const _boundaries = Number.isFinite(boundaries) ? Math.max(Math.trunc(boundaries), 0) : 1;

  const [activePage, setActivePage] = useUncontrolled({
    value: page,
    onChange,
    defaultValue: _initialPage,
    finalValue: _initialPage,
  });

  const _activePage = Number.isFinite(activePage)
    ? Math.min(Math.max(Math.trunc(activePage), _startValue), _endValue)
    : _startValue;

  const setPage = useCallback(
    (pageNumber: number) => {
      if (!Number.isFinite(pageNumber) || pageNumber < _startValue) {
        setActivePage(_startValue);
      } else if (pageNumber > _endValue) {
        setActivePage(_endValue);
      } else {
        setActivePage(Math.trunc(pageNumber));
      }
    },
    [_startValue, _endValue, setActivePage]
  );

  const next = useCallback(() => setPage(_activePage + 1), [_activePage, setPage]);
  const previous = useCallback(() => setPage(_activePage - 1), [_activePage, setPage]);
  const first = useCallback(() => setPage(_startValue), [setPage, _startValue]);
  const last = useCallback(() => setPage(_endValue), [_endValue, setPage]);

  const paginationRange = useMemo((): (number | 'dots')[] => {
    const totalPageNumbers = _siblings * 2 + 3 + _boundaries * 2;
    if (totalPageNumbers >= _total) {
      return range(_startValue, _endValue);
    }

    const leftSiblingIndex = Math.max(_activePage - _siblings, _startValue + _boundaries - 1);
    const rightSiblingIndex = Math.min(_activePage + _siblings, _endValue - _boundaries);

    const shouldShowLeftDots = leftSiblingIndex > _startValue + _boundaries + 1;
    const shouldShowRightDots = rightSiblingIndex < _endValue - (_boundaries + 1);

    if (!shouldShowLeftDots && shouldShowRightDots) {
      const leftItemCount = _siblings * 2 + _boundaries + 2;
      return [
        ...range(_startValue, _startValue + leftItemCount - 1),
        DOTS,
        ...range(_endValue - (_boundaries - 1), _endValue),
      ];
    }

    if (shouldShowLeftDots && !shouldShowRightDots) {
      const rightItemCount = _boundaries + 1 + 2 * _siblings;
      return [
        ...range(_startValue, _startValue + _boundaries - 1),
        DOTS,
        ...range(_endValue - rightItemCount, _endValue),
      ];
    }

    return [
      ...range(_startValue, _startValue + _boundaries - 1),
      DOTS,
      ...range(leftSiblingIndex, rightSiblingIndex),
      DOTS,
      ...range(_endValue - _boundaries + 1, _endValue),
    ];
  }, [_total, _siblings, _activePage, _startValue, _endValue, _boundaries]);

  return {
    range: paginationRange,
    active: _activePage,
    setPage,
    next,
    previous,
    first,
    last,
  };
}

export namespace usePagination {
  export type Options = UsePaginationOptions;
  export type ReturnValue = UsePaginationReturnValue;
}
