import { act, renderHook } from '@testing-library/react';
import { usePagination } from './use-pagination';

describe('@mantine/hooks/use-pagination', () => {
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

  it('clamps initialPage to the last page', () => {
    const { result } = renderHook(() => usePagination({ total: 10, initialPage: 15 }));
    expect(result.current.active).toBe(10);
    expect(result.current.range).toContain(10);
  });

  it('truncates fractional page, siblings and boundaries values', () => {
    const { result } = renderHook(() =>
      usePagination({ total: 20, page: 10.9, siblings: 1.9, boundaries: 1.9 })
    );
    expect(result.current.active).toBe(10);
    expect(result.current.range).toStrictEqual([1, 'dots', 9, 10, 11, 'dots', 20]);
  });

  it('truncates fractional page passed to setPage', () => {
    const { result } = renderHook(() => usePagination({ total: 10 }));
    act(() => result.current.setPage(3.9));
    expect(result.current.active).toBe(3);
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
});
