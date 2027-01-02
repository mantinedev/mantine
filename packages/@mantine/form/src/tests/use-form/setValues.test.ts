import { act, renderHook } from '@testing-library/react';
import { FormMode } from '../../types';
import { useForm } from '../../use-form';

interface Values {
  a: number;
  b: number;
}

function tests(mode: FormMode) {
  it('resets errors when setValues is called', () => {
    const hook = renderHook(() => useForm<Values>({ mode, initialErrors: { a: 1, b: 2 } }));
    expect(hook.result.current.errors).toStrictEqual({ a: 1, b: 2 });
    act(() => hook.result.current.setValues({ a: 1, b: 2 }));
    expect(hook.result.current.errors).toStrictEqual({});
  });

  it('does not reset errors when setValues is called if clearInputErrorOnChange is false', () => {
    const hook = renderHook(() =>
      useForm<Values>({
        mode,
        initialErrors: { a: 1, b: 2 },
        clearInputErrorOnChange: false,
      })
    );

    expect(hook.result.current.errors).toStrictEqual({ a: 1, b: 2 });
    act(() => hook.result.current.setValues({ a: 1, b: 2 }));
    expect(hook.result.current.errors).toStrictEqual({ a: 1, b: 2 });
  });

  it('allows setting values partial', () => {
    const hook = renderHook(() => useForm<Values>({ mode, initialValues: { a: 1, b: 2 } }));
    act(() => hook.result.current.setValues({ a: 3 }));
    expect(hook.result.current.getValues()).toStrictEqual({ a: 3, b: 2 });
  });

  it('drops the pending async validation only of the values that setValues replaces', async () => {
    const pending: Record<string, (error: string | null) => void> = {};
    const rule = (key: string) => () =>
      new Promise<string | null>((resolve) => {
        pending[key] = resolve;
      });
    const hook = renderHook(() =>
      useForm<Values>({
        mode,
        initialValues: { a: 1, b: 2 },
        validateInputOnChange: true,
        validate: { a: rule('a'), b: rule('b') },
      })
    );

    act(() => hook.result.current.setFieldValue('a', 10));
    act(() => hook.result.current.setFieldValue('b', 20));
    act(() => hook.result.current.setValues({ a: 3 }));
    expect(hook.result.current.isValidating('a')).toBe(false);
    expect(hook.result.current.isValidating('b')).toBe(true);

    await act(async () => {
      pending.a('error of 10');
      pending.b('error of 20');
    });
    expect(hook.result.current.errors).toStrictEqual({ b: 'error of 20' });
  });
}

describe('@mantine/form/setValues-controlled', () => {
  tests('controlled');
});

describe('@mantine/form/setValues-uncontrolled', () => {
  tests('uncontrolled');
});
