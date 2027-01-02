import { act, renderHook } from '@testing-library/react';
import { FormMode } from '../../types';
import { useForm } from '../../use-form';

function tests(mode: FormMode) {
  it('initializes form with given values with form.initialize', () => {
    const hook = renderHook(() => useForm({ mode, initialValues: { a: 1, b: 2 } }));
    expect(hook.result.current.getValues()).toStrictEqual({ a: 1, b: 2 });

    act(() => hook.result.current.initialize({ a: 3, b: 4 }));
    expect(hook.result.current.getValues()).toStrictEqual({ a: 3, b: 4 });
    expect(hook.result.current.initialized).toBe(true);

    act(() => hook.result.current.setValues({ a: 1, b: 2 }));
    act(() => hook.result.current.initialize({ a: 5, b: 6 }));
    expect(hook.result.current.getValues()).toStrictEqual({ a: 1, b: 2 });
  });

  it('drops the pending async validation of a value that form.initialize replaces', async () => {
    const pending: Array<(error: string | null) => void> = [];
    const hook = renderHook(() =>
      useForm({
        mode,
        initialValues: { street: '' },
        validateInputOnChange: true,
        validate: {
          street: () => new Promise<string | null>((resolve) => pending.push(resolve)),
        },
      })
    );

    act(() => hook.result.current.setFieldValue('street', 'bad'));
    expect(hook.result.current.isValidating('street')).toBe(true);

    act(() => hook.result.current.initialize({ street: '9 Saved Road' }));
    expect(hook.result.current.isValidating('street')).toBe(false);

    await act(async () => pending[0]('"bad" does not exist'));
    expect(hook.result.current.getValues()).toStrictEqual({ street: '9 Saved Road' });
    expect(hook.result.current.errors).toStrictEqual({});
  });
}

describe('@mantine/form/initialize-controlled', () => {
  tests('controlled');
});

describe('@mantine/form/initialize-uncontrolled', () => {
  tests('uncontrolled');
});
