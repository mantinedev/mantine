import { useCallback, useInsertionEffect, useMemo, useRef } from 'react';
import { useUncontrolled } from '../use-uncontrolled/use-uncontrolled';

function range(start: number, end: number) {
  const length = end - start + 1;
  return Array.from({ length }, (_, index) => index + start);
}

export const DOTS = 'dots';

interface PaginationRangeOptions {
  siblings: number;
  boundaries: number;
  startValue: number;
  endValue: number;
}

function getPaginationRange(
  activePage: number,
  { siblings, boundaries, startValue, endValue }: PaginationRangeOptions
): (number | 'dots')[] {
  const totalPageNumbers = siblings * 2 + 3 + boundaries * 2;
  if (totalPageNumbers >= endValue - startValue + 1) {
    return range(startValue, endValue);
  }

  const leftSiblingIndex = Math.max(activePage - siblings, startValue + boundaries - 1);
  const rightSiblingIndex = Math.min(activePage + siblings, endValue - boundaries);

  const shouldShowLeftDots = leftSiblingIndex > startValue + boundaries + 1;
  const shouldShowRightDots = rightSiblingIndex < endValue - (boundaries + 1);

  if (!shouldShowLeftDots && shouldShowRightDots) {
    const leftItemCount = siblings * 2 + boundaries + 2;
    return [
      ...range(startValue, startValue + leftItemCount - 1),
      DOTS,
      ...range(endValue - (boundaries - 1), endValue),
    ];
  }

  if (shouldShowLeftDots && !shouldShowRightDots) {
    const rightItemCount = boundaries + 1 + 2 * siblings;
    return [
      ...range(startValue, startValue + boundaries - 1),
      DOTS,
      ...range(endValue - rightItemCount, endValue),
    ];
  }

  return [
    ...range(startValue, startValue + boundaries - 1),
    DOTS,
    ...range(leftSiblingIndex, rightSiblingIndex),
    DOTS,
    ...range(endValue - boundaries + 1, endValue),
  ];
}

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

  /** Total amount of pages, same value as the `total` option */
  total: number;

  /** Number of the first page, normalized `startValue` option */
  startValue: number;

  /** Function to get active page number */
  getActive: () => number;

  /** Function to get array of page numbers and dots */
  getRange: () => (number | 'dots')[];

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
  const _initialPage = initialPage ?? _startValue;

  const [activePage, setActivePage] = useUncontrolled({
    value: page,
    onChange,
    defaultValue: _initialPage,
    finalValue: _initialPage,
  });

  const rangeOptions = { siblings, boundaries, startValue: _startValue, endValue: _endValue };
  const paginationRange = useMemo(
    () => getPaginationRange(activePage, rangeOptions),
    [siblings, activePage, _startValue, _endValue, boundaries]
  );

  const state = {
    range: paginationRange,
    active: activePage,
    rangeOptions,
    controlled: page !== undefined,
  };
  const latest = useRef(state);
  const activeRef = useRef(activePage);
  const committed = useMemo(() => new WeakSet<UsePaginationReturnValue>(), []);

  const setPage = useCallback(
    (pageNumber: number) => {
      const { startValue, endValue } = latest.current.rangeOptions;
      const nextPage = Math.min(Math.max(pageNumber, startValue), endValue);

      if (!latest.current.controlled) {
        activeRef.current = nextPage;
      }

      setActivePage(nextPage);
    },
    [setActivePage]
  );

  const next = useCallback(() => setPage(activeRef.current + 1), [setPage]);
  const previous = useCallback(() => setPage(activeRef.current - 1), [setPage]);
  const first = useCallback(() => setPage(latest.current.rangeOptions.startValue), [setPage]);
  const last = useCallback(() => setPage(latest.current.rangeOptions.endValue), [setPage]);

  const getActive = useCallback(
    function (this: UsePaginationReturnValue | void) {
      return this && this.active !== undefined && !committed.has(this)
        ? this.active
        : activeRef.current;
    },
    [committed]
  );

  const getRange = useCallback(
    function (this: UsePaginationReturnValue | void) {
      if (this && this.range && !committed.has(this)) {
        return this.range;
      }
      return activeRef.current === latest.current.active
        ? latest.current.range
        : getPaginationRange(activeRef.current, latest.current.rangeOptions);
    },
    [committed]
  );

  const controller = useMemo(
    () => ({
      range: paginationRange,
      active: activePage,
      total,
      startValue: _startValue,
      getActive,
      getRange,
      setPage,
      next,
      previous,
      first,
      last,
    }),
    [paginationRange, activePage, total, _startValue]
  );

  useInsertionEffect(() => {
    committed.add(controller);
    latest.current = state;
    activeRef.current = activePage;
  });

  return controller;
}

export namespace usePagination {
  export type Options = UsePaginationOptions;
  export type ReturnValue = UsePaginationReturnValue;
}
