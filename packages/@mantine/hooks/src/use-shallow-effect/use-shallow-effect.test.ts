import { renderHook } from '@testing-library/react';
import { useShallowEffect } from './use-shallow-effect';

describe('@mantine/hooks/use-shallow-effect', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('is called on initial render', () => {
    const spy = jest.fn();
    renderHook(() => useShallowEffect(spy, []));
    expect(spy).toHaveBeenCalled();
  });

  it('is called without dependencies', () => {
    const spy = jest.fn();
    const hook = renderHook(() => useShallowEffect(spy));
    expect(spy).toHaveBeenCalled();

    hook.rerender();
    hook.rerender();
    expect(spy.mock.calls.length).toBe(3);
  });

  it('is called with an empty dependency array', () => {
    const spy = jest.fn();
    const hook = renderHook(() => useShallowEffect(spy, []));
    expect(spy).toHaveBeenCalled();
    hook.rerender();
    hook.rerender();
    expect(spy.mock.calls.length).toBe(1);
  });

  it('is called with a non-empty dependency array on rerenders', () => {
    const spy = jest.fn();
    const hook = renderHook(({ cb, deps }) => useShallowEffect(cb, deps), {
      initialProps: { cb: spy, deps: [{ a: 1 }] },
    });
    expect(spy).toHaveBeenCalled();

    hook.rerender({ cb: spy, deps: [{ a: 1 }] });
    expect(spy.mock.calls.length).toBe(1);
  });

  it('is called with the same object on rerenders', () => {
    const spy = jest.fn();
    const hook = renderHook(({ cb, deps }) => useShallowEffect(cb, deps), {
      initialProps: { cb: spy, deps: [{ a: 1 }] },
    });
    expect(spy).toHaveBeenCalled();

    hook.rerender({ cb: spy, deps: [{ a: 1 }] });
    hook.rerender({ cb: spy, deps: [{ a: 1 }] });
    expect(spy.mock.calls.length).toBe(1);
  });

  it.each([
    ['date', new Date(2024, 0, 1), new Date(2024, 0, 1), new Date(2024, 0, 2)],
    ['set', new Set([1]), new Set([1]), new Set([2])],
    ['map', new Map([['a', 1]]), new Map([['a', 1]]), new Map([['a', 2]])],
  ])('is called when the contents of a %s dependency change', (_name, initial, same, changed) => {
    const spy = jest.fn();
    const hook = renderHook(({ value }) => useShallowEffect(spy, [value]), {
      initialProps: { value: initial as unknown },
    });

    hook.rerender({ value: same });
    expect(spy).toHaveBeenCalledTimes(1);

    hook.rerender({ value: changed });
    expect(spy).toHaveBeenCalledTimes(2);
  });

  it.each([
    ['date', () => new Date(1)],
    ['set', () => new Set([1])],
    ['map', () => new Map([['a', 1]])],
  ])('is called when own keys of a %s dependency change', (_name, create) => {
    const spy = jest.fn();
    const hook = renderHook(({ value }) => useShallowEffect(spy, [value]), {
      initialProps: { value: Object.assign(create(), { zone: 'UTC' }) as unknown },
    });

    hook.rerender({ value: Object.assign(create(), { zone: 'UTC' }) });
    expect(spy).toHaveBeenCalledTimes(1);

    hook.rerender({ value: Object.assign(create(), { zone: 'America/New_York' }) });
    expect(spy).toHaveBeenCalledTimes(2);

    hook.rerender({ value: create() });
    expect(spy).toHaveBeenCalledTimes(3);
  });
});
