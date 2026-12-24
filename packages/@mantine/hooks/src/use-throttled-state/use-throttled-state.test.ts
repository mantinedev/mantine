import { act, renderHook } from '@testing-library/react';
import { useThrottledState } from './use-throttled-state';

describe('useThrottledState', () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('should update value with throttling', () => {
    const hook = renderHook(() => useThrottledState(0, 100));
    act(() => {
      hook.result.current[1](1);
      hook.result.current[1](2);
      hook.result.current[1](3);
    });

    expect(hook.result.current[0]).toBe(1);

    act(() => {
      jest.advanceTimersByTime(100);
    });

    expect(hook.result.current[0]).toBe(3);

    act(() => {
      jest.advanceTimersByTime(100);

      hook.result.current[1](4);
    });

    expect(hook.result.current[0]).toBe(4);
  });

  it('stores a function as the default value without calling it', () => {
    const initial = jest.fn();
    const next = jest.fn();
    const trailing = jest.fn();
    const hook = renderHook(() => useThrottledState(initial, 100));

    expect(hook.result.current[0]).toBe(initial);

    act(() => hook.result.current[1](() => next));
    expect(hook.result.current[0]).toBe(next);

    act(() => hook.result.current[1](() => trailing));
    act(() => {
      jest.advanceTimersByTime(100);
    });
    expect(hook.result.current[0]).toBe(trailing);

    expect(initial).not.toHaveBeenCalled();
    expect(next).not.toHaveBeenCalled();
    expect(trailing).not.toHaveBeenCalled();
  });

  it('should clear timeout on unmount', () => {
    const clearTimeoutSpy = jest.spyOn(window, 'clearTimeout');
    const hook = renderHook(() => useThrottledState(0, 100));

    act(() => {
      hook.result.current[1](1);
      hook.result.current[1](2);
    });

    hook.unmount();
    jest.advanceTimersByTime(100);

    expect(hook.result.current[0]).toBe(1);
    expect(clearTimeoutSpy).toHaveBeenCalledTimes(1);
  });
});
