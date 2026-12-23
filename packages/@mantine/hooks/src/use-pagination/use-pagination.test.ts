import { startTransition, useLayoutEffect, useState } from 'react';
import { act, renderHook } from '@testing-library/react';
import { usePagination } from './use-pagination';

describe('@mantine/hooks/use-pagination', () => {
  it('renders the current page and range from getters when controlled props change', () => {
    const { result, rerender } = renderHook(
      (page) => {
        const controller = usePagination({ total: 10, page });
        return { active: controller.getActive(), range: controller.getRange() };
      },
      { initialProps: 1 }
    );

    rerender(10);
    expect(result.current).toEqual({ active: 10, range: [1, 'dots', 6, 7, 8, 9, 10] });
  });

  it('uses committed state when a page update suspends', () => {
    const onChange = jest.fn();
    const pending = new Promise(() => {});
    const { result } = renderHook(() => {
      const [page, setPage] = useState(2);
      const controller = usePagination({ page, total: 10, onChange });
      if (page === 6) {
        throw pending;
      }
      return { controller, setPage };
    });

    act(() => startTransition(() => result.current.setPage(6)));
    act(() => result.current.controller.next());
    expect(onChange).toHaveBeenCalledWith(3);
    expect(result.current.controller.getActive()).toBe(2);
    expect(result.current.controller.getRange()).toEqual(result.current.controller.range);
  });

  it('uses the new bounds when an action runs in a layout effect', () => {
    const { result, rerender } = renderHook(
      (total) => {
        const controller = usePagination({ total, initialPage: 2 });
        useLayoutEffect(() => {
          if (total === 4) {
            controller.last();
          }
        }, [total]);
        return controller;
      },
      { initialProps: 10 }
    );

    rerender(4);
    expect(result.current.active).toBe(4);
  });

  it('returns the same controller until the state changes', () => {
    const hook = renderHook(() => usePagination({ total: 10 }));
    const initial = hook.result.current;
    hook.rerender();
    expect(hook.result.current).toBe(initial);

    act(() => hook.result.current.setPage(5));
    expect(hook.result.current).not.toBe(initial);
  });

  it('keeps actions stable when the state changes', () => {
    const actions = [
      'setPage',
      'next',
      'previous',
      'first',
      'last',
      'getActive',
      'getRange',
    ] as const;
    const hook = renderHook(() => usePagination({ total: 10 }));
    const initial = actions.map((action) => hook.result.current[action]);

    act(() => hook.result.current.setPage(5));
    actions.forEach((action, index) => {
      expect(hook.result.current[action]).toBe(initial[index]);
    });
  });

  it('returns active page and range from getters', () => {
    const hook = renderHook(() => usePagination({ total: 10, initialPage: 3 }));
    const { getActive, getRange } = hook.result.current;
    expect(getActive()).toBe(3);
    expect(getRange()).toEqual([1, 2, 3, 4, 5, 'dots', 10]);

    act(() => hook.result.current.setPage(7));
    expect(getActive()).toBe(7);
    expect(getRange()).toEqual([1, 'dots', 6, 7, 8, 9, 10]);
  });

  it('setPage function sets active page', () => {
    const { result } = renderHook(() => usePagination({ total: 10 }));

    act(() => result.current.setPage(5));
    expect(result.current.active).toBe(5);

    act(() => result.current.setPage(15));
    expect(result.current.active).toBe(10);

    act(() => result.current.setPage(-1));
    expect(result.current.active).toBe(1);
  });

  it('returns correct initial state', () => {
    const { result } = renderHook(() => usePagination({ total: 10 }));
    expect(result.current.range).toStrictEqual([1, 2, 3, 4, 5, 'dots', 10]);
    expect(result.current.active).toBe(1);
  });

  it('does not change range length between page changes', () => {
    const { result } = renderHook(() => usePagination({ total: 10 }));

    [...new Array(10).fill(null)].forEach(() => {
      expect(result.current.range.length).toBe(7);
      act(() => result.current.next());
    });
  });

  it('returns correct initial state with custom parameters', () => {
    const { result } = renderHook(() =>
      usePagination({
        total: 20,
        siblings: 2,
        boundaries: 2,
        initialPage: 7,
      })
    );

    expect(result.current.range).toStrictEqual([1, 2, 'dots', 5, 6, 7, 8, 9, 'dots', 19, 20]);
    expect(result.current.active).toBe(7);
  });

  it('calls onChange correctly with active page', () => {
    const spy = jest.fn();
    const { result } = renderHook(() =>
      usePagination({
        page: 7,
        onChange: spy,
        total: 20,
        siblings: 2,
        boundaries: 2,
      })
    );

    act(() => result.current.next());

    expect(spy).toHaveBeenCalledTimes(1);
    expect(spy).toHaveBeenCalledWith(8);
  });

  it('does not change range length between page changes with custom parameters', () => {
    const { result } = renderHook(() =>
      usePagination({
        total: 20,
        siblings: 2,
        boundaries: 2,
        initialPage: 7,
      })
    );

    [...new Array(20).fill(null)].forEach(() => {
      expect(result.current.range.length).toBe(11);

      act(() => result.current.next());
    });
  });

  it('does not hide a single page behind dots', () => {
    const { result } = renderHook(() => usePagination({ total: 10, initialPage: 7 }));
    expect(result.current.range).toStrictEqual([1, 'dots', 6, 7, 8, 9, 10]);
  });

  it('does not hide a single page behind dots with custom parameters', () => {
    const { result } = renderHook(() =>
      usePagination({
        total: 20,
        siblings: 2,
        boundaries: 2,
        initialPage: 15,
      })
    );

    expect(result.current.range).toStrictEqual([1, 2, 'dots', 13, 14, 15, 16, 17, 18, 19, 20]);
  });

  it('truncates total value', () => {
    const hook = renderHook(() => usePagination({ total: 45.21 }));
    expect(hook.result.current.range).toStrictEqual([1, 2, 3, 4, 5, 'dots', 45]);
  });

  it('handles negative total value correctly', () => {
    const hook = renderHook(() => usePagination({ total: -5 }));
    expect(hook.result.current.range).toStrictEqual([1]);
  });

  it('handles startValue correctly', () => {
    const { result } = renderHook(() => usePagination({ total: 15, startValue: 5 }));
    expect(result.current.range).toStrictEqual([5, 6, 7, 8, 9, 'dots', 15]);
    expect(result.current.active).toBe(5);

    act(() => result.current.setPage(10));
    expect(result.current.active).toBe(10);
    expect(result.current.range).toStrictEqual([5, 'dots', 9, 10, 11, 'dots', 15]);

    act(() => result.current.first());
    expect(result.current.active).toBe(5);

    act(() => result.current.last());
    expect(result.current.active).toBe(15);

    act(() => result.current.setPage(3));
    expect(result.current.active).toBe(5);

    act(() => result.current.setPage(20));
    expect(result.current.active).toBe(15);
  });

  it('next and previous use the current page after the state changes', () => {
    const { result } = renderHook(() => usePagination({ total: 10 }));
    const { next, previous } = result.current;

    act(() => next());
    expect(result.current.active).toBe(2);

    act(() => next());
    expect(result.current.active).toBe(3);

    act(() => previous());
    expect(result.current.active).toBe(2);
  });

  it('supports consecutive calls within one batch', () => {
    const { result } = renderHook(() => usePagination({ total: 10 }));

    act(() => {
      result.current.next();
      result.current.next();
      result.current.next();
    });

    expect(result.current.active).toBe(4);

    act(() => {
      result.current.last();
      result.current.previous();
    });

    expect(result.current.active).toBe(9);
  });

  it('returns the latest page and range from getters within one batch', () => {
    const { result } = renderHook(() => usePagination({ total: 20 }));
    let active = 0;
    let range: (number | 'dots')[] = [];

    act(() => {
      result.current.setPage(10);
      active = result.current.getActive();
      range = result.current.getRange();
    });

    expect(active).toBe(10);
    expect(range).toStrictEqual([1, 'dots', 9, 10, 11, 'dots', 20]);
    expect(result.current.getRange()).toStrictEqual(range);
  });

  it('clamps consecutive calls within one batch to the total', () => {
    const { result } = renderHook(() => usePagination({ total: 3 }));

    act(() => {
      result.current.next();
      result.current.next();
      result.current.next();
    });

    expect(result.current.active).toBe(3);
  });

  it('does not write through the page in controlled mode', () => {
    const onChange = jest.fn();
    const { result } = renderHook(() => usePagination({ total: 10, page: 5, onChange }));
    let active = 0;

    act(() => {
      result.current.next();
      active = result.current.getActive();
    });

    expect(active).toBe(5);
    expect(onChange).toHaveBeenCalledWith(6);
    expect(result.current.active).toBe(5);
  });

  it('returns normalized startValue', () => {
    expect(renderHook(() => usePagination({ total: 10 })).result.current.startValue).toBe(1);
    expect(
      renderHook(() => usePagination({ total: 10, startValue: 3 })).result.current.startValue
    ).toBe(3);
    expect(
      renderHook(() => usePagination({ total: 10, startValue: 0 })).result.current.startValue
    ).toBe(1);
  });
});
