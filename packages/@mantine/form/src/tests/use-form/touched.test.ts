import { act, renderHook } from '@testing-library/react';
import { FormMode } from '../../types';
import { useForm } from '../../use-form';

function tests(mode: FormMode) {
  it('accepts initial touched state', () => {
    const hook = renderHook(() => useForm({ mode, initialTouched: { a: true, b: false } }));
    expect(hook.result.current.isTouched('a')).toBe(true);
    expect(hook.result.current.isTouched('b')).toBe(false);
    expect(hook.result.current.isTouched()).toBe(true);
  });

  it('sets field as touched if value changes', () => {
    const hook = renderHook(() => useForm({ mode, initialValues: { a: 1 } }));
    expect(hook.result.current.isTouched('a')).toBe(false);
    expect(hook.result.current.isTouched()).toBe(false);

    act(() => hook.result.current.setFieldValue('a', 5));
    expect(hook.result.current.isTouched('a')).toBe(true);
    expect(hook.result.current.isTouched()).toBe(true);
  });

  it('allows to set touched state with setTouched handler', () => {
    const hook = renderHook(() => useForm({ mode }));
    expect(hook.result.current.isTouched()).toBe(false);
    expect(hook.result.current.isTouched('a')).toBe(false);

    act(() => hook.result.current.setTouched({ a: true }));
    expect(hook.result.current.isTouched()).toBe(true);
    expect(hook.result.current.isTouched('a')).toBe(true);
  });

  it('resets status with resetTouched handler', () => {
    const hook = renderHook(() => useForm({ mode, initialTouched: { a: true } }));
    expect(hook.result.current.isTouched()).toBe(true);

    act(() => hook.result.current.resetTouched());
    expect(hook.result.current.isTouched()).toBe(false);
  });

  it('sets field as touched with getInputProps onFocus', () => {
    const hook = renderHook(() => useForm({ mode, initialValues: { a: 1 } }));
    expect(hook.result.current.isTouched()).toBe(false);
    expect(hook.result.current.isTouched('a')).toBe(false);

    act(() => hook.result.current.getInputProps('a').onFocus());
    expect(hook.result.current.isTouched()).toBe(true);
    expect(hook.result.current.isTouched('a')).toBe(true);
  });

  it('does not set field as touched if touchTrigger is focus and field was changed with form.setFieldValue', () => {
    const hook = renderHook(() =>
      useForm({ mode, initialValues: { a: 1 }, touchTrigger: 'focus' })
    );
    expect(hook.result.current.isTouched()).toBe(false);
    expect(hook.result.current.isTouched('a')).toBe(false);

    act(() => hook.result.current.setFieldValue('a', 5));
    expect(hook.result.current.isTouched()).toBe(false);
    expect(hook.result.current.isTouched('a')).toBe(false);

    act(() => hook.result.current.getInputProps('a').onFocus());
    expect(hook.result.current.isTouched()).toBe(true);
  });

  it('keeps touched state with its list item when an item is removed', () => {
    const hook = renderHook(() =>
      useForm({ mode, initialValues: { a: [{ b: 1 }, { b: 2 }, { b: 3 }] } })
    );

    act(() => hook.result.current.getInputProps('a.2.b').onFocus());
    act(() => hook.result.current.removeListItem('a', 0));

    expect(hook.result.current.getTouched()).toStrictEqual({ 'a.1.b': true });
    expect(hook.result.current.isTouched('a.1.b')).toBe(true);
    expect(hook.result.current.isTouched('a.2.b')).toBe(false);
  });

  it('clears touched state of the removed list item', () => {
    const hook = renderHook(() =>
      useForm({ mode, initialValues: { a: [{ b: 1 }, { b: 2 }, { b: 3 }] } })
    );

    act(() => hook.result.current.getInputProps('a.0.b').onFocus());
    act(() => hook.result.current.removeListItem('a', 0));

    expect(hook.result.current.getTouched()).toStrictEqual({});
    expect(hook.result.current.isTouched('a')).toBe(false);
  });

  it('clears touched state of a removed primitive list item', () => {
    const hook = renderHook(() => useForm({ mode, initialValues: { a: ['x', 'y'] } }));

    act(() => hook.result.current.getInputProps('a.1').onFocus());
    act(() => hook.result.current.removeListItem('a', 1));

    expect(hook.result.current.getTouched()).toStrictEqual({});
    expect(hook.result.current.isTouched('a')).toBe(false);
  });

  it('keeps touched state with its list item when an item is inserted', () => {
    const hook = renderHook(() => useForm({ mode, initialValues: { a: [{ b: 1 }, { b: 2 }] } }));

    act(() => hook.result.current.getInputProps('a.0.b').onFocus());
    act(() => hook.result.current.insertListItem('a', { b: 3 }, 0));

    expect(hook.result.current.getTouched()).toStrictEqual({ 'a.1.b': true });
    expect(hook.result.current.isTouched('a.0.b')).toBe(false);
  });

  it('does not change touched state when an item is appended', () => {
    const hook = renderHook(() => useForm({ mode, initialValues: { a: [{ b: 1 }, { b: 2 }] } }));

    act(() => hook.result.current.getInputProps('a.0.b').onFocus());
    act(() => hook.result.current.insertListItem('a', { b: 3 }));

    expect(hook.result.current.getTouched()).toStrictEqual({ 'a.0.b': true });
  });

  it('keeps touched state with its list items when inserting at a negative index', () => {
    const hook = renderHook(() => useForm({ mode, initialValues: { a: ['x', 'y', 'z'] } }));

    act(() => hook.result.current.setTouched({ 'a.0': true, 'a.2': true }));
    act(() => hook.result.current.insertListItem('a', 'new', -1));

    expect(hook.result.current.getValues().a).toEqual(['x', 'y', 'new', 'z']);
    expect(hook.result.current.getTouched()).toStrictEqual({ 'a.0': true, 'a.3': true });
  });

  it('keeps touched state with its list item when an item is reordered', () => {
    const hook = renderHook(() =>
      useForm({ mode, initialValues: { a: [{ b: 1 }, { b: 2 }, { b: 3 }] } })
    );

    act(() => hook.result.current.getInputProps('a.0.b').onFocus());
    act(() => hook.result.current.reorderListItem('a', { from: 0, to: 2 }));

    expect(hook.result.current.getTouched()).toStrictEqual({ 'a.2.b': true });
    expect(hook.result.current.isTouched('a.0.b')).toBe(false);
  });

  it('keeps touched state on the last item when moving past the end of a list', () => {
    const hook = renderHook(() => useForm({ mode, initialValues: { a: ['x', 'y', 'z'] } }));

    act(() => hook.result.current.getInputProps('a.0').onFocus());
    act(() => hook.result.current.reorderListItem('a', { from: 0, to: 3 }));

    expect(hook.result.current.getValues().a).toEqual(['y', 'z', 'x']);
    expect(hook.result.current.getTouched()).toStrictEqual({ 'a.2': true });
  });

  it('ignores reorders from a missing list item', () => {
    const hook = renderHook(() => useForm({ mode, initialValues: { a: ['x', 'y'] } }));

    act(() => hook.result.current.getInputProps('a.0').onFocus());
    act(() => hook.result.current.reorderListItem('a', { from: 2, to: 0 }));

    expect(hook.result.current.getValues().a).toEqual(['x', 'y']);
    expect(hook.result.current.getTouched()).toStrictEqual({ 'a.0': true });
  });

  it('moves touched state only inside the changed nested list', () => {
    const hook = renderHook(() =>
      useForm({
        mode,
        initialValues: {
          a: [{ b: [{ c: 1 }, { c: 2 }] }, { b: [{ c: 3 }, { c: 4 }] }],
          d: 'value',
        },
      })
    );

    act(() => hook.result.current.getInputProps('a.0.b.1.c').onFocus());
    act(() => hook.result.current.getInputProps('a.1.b.1.c').onFocus());
    act(() => hook.result.current.getInputProps('d').onFocus());
    act(() => hook.result.current.removeListItem('a.1.b', 0));

    expect(hook.result.current.getTouched()).toStrictEqual({
      'a.0.b.1.c': true,
      'a.1.b.0.c': true,
      d: true,
    });
  });
}

describe('@mantine/form/touched-controlled', () => {
  tests('controlled');
});

describe('@mantine/form/touched-uncontrolled', () => {
  tests('uncontrolled');
});
