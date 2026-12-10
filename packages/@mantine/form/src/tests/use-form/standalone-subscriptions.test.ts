import { act, renderHook } from '@testing-library/react';
import { useDirty, useForm, useTouched, useWatchValue } from '../../index';

describe('@mantine/form/standalone subscriptions', () => {
  it('switches subscriptions when a different form is passed with the same path', () => {
    const first = renderHook(() => useForm({ initialValues: { user: { name: 'first' } } }));
    const second = renderHook(() => useForm({ initialValues: { user: { name: 'second' } } }));
    const field = renderHook(
      ({ form }) => ({
        value: useWatchValue(form, 'user.name'),
        dirty: useDirty(form),
        touched: useTouched(form, 'user.name'),
      }),
      { initialProps: { form: first.result.current } }
    );

    act(() => first.result.current.setFieldValue('user.name', 'updated'));
    expect(field.result.current).toEqual({ value: 'updated', dirty: true, touched: true });

    field.rerender({ form: second.result.current });
    expect(field.result.current).toEqual({ value: 'second', dirty: false, touched: false });

    act(() => second.result.current.setFieldValue('user.name', 'new value'));
    expect(field.result.current).toEqual({ value: 'new value', dirty: true, touched: true });

    act(() => first.result.current.reset());
    expect(field.result.current).toEqual({ value: 'new value', dirty: true, touched: true });
  });
});
