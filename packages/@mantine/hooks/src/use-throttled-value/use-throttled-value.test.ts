import { act, renderHook } from '@testing-library/react';
import { useThrottledValue } from './use-throttled-value';

describe('useThrottledValue', () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterAll(() => {
    jest.useRealTimers();
  });

  it('should return the initial value', () => {
    const { result } = renderHook(() => useThrottledValue('initial', 1000));
    expect(result.current).toBe('initial');
  });

  it('throttles function values without calling them', () => {
    const initial = jest.fn();
    const next = jest.fn();
    const trailing = jest.fn();
    const { result, rerender } = renderHook(({ value }) => useThrottledValue(value, 1000), {
      initialProps: { value: initial },
    });

    expect(result.current).toBe(initial);
    rerender({ value: next });
    expect(result.current).toBe(next);
    rerender({ value: trailing });
    expect(result.current).toBe(next);
    act(() => jest.advanceTimersByTime(1000));
    expect(result.current).toBe(trailing);
    expect(initial).not.toHaveBeenCalled();
    expect(next).not.toHaveBeenCalled();
    expect(trailing).not.toHaveBeenCalled();
  });

  it('preserves changes between positive and negative zero', () => {
    const { result, rerender } = renderHook(({ value }) => useThrottledValue(value, 1000), {
      initialProps: { value: 0 },
    });

    rerender({ value: -0 });
    expect(result.current).toBe(-0);
    rerender({ value: 0 });
    act(() => jest.advanceTimersByTime(1000));
    expect(result.current).toBe(0);
  });

  it('should throttle the value update', () => {
    const { result, rerender } = renderHook(({ value, delay }) => useThrottledValue(value, delay), {
      initialProps: { value: 'initial', delay: 1000 },
    });

    act(() => {
      rerender({ value: 'updated', delay: 1000 });
    });

    expect(result.current).toBe('updated');

    jest.advanceTimersByTime(1000);

    act(() => {
      rerender({ value: 'updated-2', delay: 1000 });
    });

    act(() => {
      rerender({ value: 'updated-3', delay: 1000 });
    });

    act(() => {
      jest.advanceTimersByTime(3000);
    });

    expect(result.current).toBe('updated-3');
  });

  it('should clear timeout on unmount', () => {
    const clearTimeoutSpy = jest.spyOn(window, 'clearTimeout');
    const { result, rerender, unmount } = renderHook(
      ({ value, delay }) => useThrottledValue(value, delay),
      {
        initialProps: { value: 'initial', delay: 1000 },
      }
    );

    act(() => {
      rerender({ value: 'updated', delay: 1000 });
    });

    act(() => {
      rerender({ value: 'updated-2', delay: 1000 });
    });

    unmount();
    jest.advanceTimersByTime(1000);

    expect(result.current).toBe('updated');
    expect(clearTimeoutSpy).toHaveBeenCalledTimes(1);
  });
});
