import { act, renderHook } from '@testing-library/react';
import { useToggle } from './use-toggle';

describe('@mantine/hooks/use-toggle', () => {
  it('returns correct initial state', () => {
    const hook = renderHook(() => useToggle(['dark', 'light'] as const));
    expect(hook.result.current[0]).toBe('dark');
  });

  it('correctly toggles value', () => {
    const hook = renderHook(() => useToggle(['dark', 'light'] as const));

    act(() => hook.result.current[1]());
    expect(hook.result.current[0]).toBe('light');

    act(() => hook.result.current[1]());
    expect(hook.result.current[0]).toBe('dark');
  });

  it('correctly toggles more than two values', () => {
    const hook = renderHook(() => useToggle(['dark', 'light', 'normal'] as const));

    act(() => hook.result.current[1]());
    expect(hook.result.current[0]).toBe('light');

    act(() => hook.result.current[1]());
    expect(hook.result.current[0]).toBe('normal');

    act(() => hook.result.current[1]());
    expect(hook.result.current[0]).toBe('dark');

    act(() => hook.result.current[1]('normal'));
    expect(hook.result.current[0]).toBe('normal');

    act(() => hook.result.current[1]());
    expect(hook.result.current[0]).toBe('dark');
  });

  it('cycles through undefined and allows selecting it explicitly', () => {
    const { result } = renderHook(() => useToggle([undefined, true, false] as const));
    const toggle = result.current[1];

    act(() => toggle());
    expect(result.current[0]).toBe(true);
    act(() => toggle(undefined));
    expect(result.current[0]).toBeUndefined();
    act(() => {
      toggle();
      toggle();
    });
    expect(result.current[0]).toBe(false);
    act(() => toggle());
    expect(result.current[0]).toBeUndefined();
  });

  it('does not treat a missing array element as an undefined option', () => {
    const options = ['a', 'b'];
    options[3] = 'd';
    const { result } = renderHook(() => useToggle(options));

    act(() => result.current[1](undefined));
    expect(result.current[0]).toBe('b');
  });

  it('allows to set value', () => {
    const hook = renderHook(() => useToggle(['dark', 'light'] as const));

    act(() => hook.result.current[1]('dark'));
    expect(hook.result.current[0]).toBe('dark');

    act(() => hook.result.current[1]('dark'));
    expect(hook.result.current[0]).toBe('dark');
  });

  it('allows selecting NaN when it is one of the options', () => {
    const hook = renderHook(() => useToggle([0, 1, NaN]));

    act(() => hook.result.current[1](NaN));

    expect(hook.result.current[0]).toBeNaN();
  });

  it('allows to set value with callback function', () => {
    const hook = renderHook(() => useToggle(['dark', 'light'] as const));
    act(() => hook.result.current[1]((v) => v));
    expect(hook.result.current[0]).toBe('dark');
  });

  it('allows to use hook without options', () => {
    const hook = renderHook(() => useToggle());
    expect(hook.result.current[0]).toBe(false);
    act(() => hook.result.current[1]());
    expect(hook.result.current[0]).toBe(true);
  });
});
