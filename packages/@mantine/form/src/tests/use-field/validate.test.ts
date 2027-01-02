import { useEffect } from 'react';
import { act, renderHook } from '@testing-library/react';
import { useField } from '../../use-field';
import { isNotEmpty } from '../../validators';

function validateAsync(value: string): Promise<string | null> {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve(value === 'test' ? 'error' : null);
    }, 1000);
  });
}

describe('@mantine/form/use-field/validate', () => {
  beforeAll(() => {
    jest.useFakeTimers();
  });

  afterAll(() => {
    jest.useRealTimers();
  });

  it('supports sync validation', async () => {
    const hook = renderHook(() =>
      useField({ initialValue: 'test', validate: (value) => (value === 'test' ? 'error' : null) })
    );
    await act(() => hook.result.current.validate());
    expect(hook.result.current.error).toBe('error');

    await act(() => hook.result.current.setValue('new value'));
    await act(() => hook.result.current.validate());
    expect(hook.result.current.error).toBe(null);
  });

  it.each(['manual', 'change', 'blur'])('uses updated validation for %s calls', async (trigger) => {
    const hook = renderHook(
      ({ message }) =>
        useField({
          initialValue: 'test',
          validate: () => message,
          validateOnChange: trigger === 'change',
          validateOnBlur: trigger === 'blur',
        }),
      { initialProps: { message: 'old rule' } }
    );

    hook.rerender({ message: 'new rule' });
    await act(async () => {
      if (trigger === 'manual') {
        await hook.result.current.validate();
      } else if (trigger === 'change') {
        hook.result.current.getInputProps().onChange('updated');
      } else {
        hook.result.current.getInputProps().onBlur?.();
      }
    });

    expect(hook.result.current.error).toBe('new rule');
  });

  it('uses the updated resolver for a rejected validation', async () => {
    const validate = () => Promise.reject(new Error('invalid'));
    const hook = renderHook(
      ({ prefix }) =>
        useField({
          initialValue: 'test',
          validate,
          resolveValidationError: (error) => `${prefix}: ${(error as Error).message}`,
        }),
      { initialProps: { prefix: 'old' } }
    );

    hook.rerender({ prefix: 'new' });
    await act(() => hook.result.current.validate());

    expect(hook.result.current.error).toBe('new: invalid');
  });

  it.each([false, true])('responds to validateOnChange changing from %s', async (initial) => {
    const validate = jest.fn(() => null);
    const hook = renderHook(
      ({ validateOnChange }) => useField({ initialValue: 'test', validate, validateOnChange }),
      { initialProps: { validateOnChange: initial } }
    );

    hook.rerender({ validateOnChange: !initial });
    await act(() => hook.result.current.getInputProps().onChange('updated'));

    expect(validate).toHaveBeenCalledTimes(initial ? 0 : 1);
  });

  it('supports async validation', async () => {
    const hook = renderHook(() => useField({ initialValue: 'test', validate: validateAsync }));
    await act(() => {
      const validate = hook.result.current.validate();
      jest.advanceTimersByTime(1000);
      return validate;
    });
    expect(hook.result.current.error).toBe('error');

    await act(() => hook.result.current.setValue('new value'));
    await act(() => {
      const validate = hook.result.current.validate();
      jest.advanceTimersByTime(1000);
      return validate;
    });
    expect(hook.result.current.error).toBe(null);
  });

  it('returns validation result from validate handler', async () => {
    const sync = renderHook(() =>
      useField({ initialValue: 'test', validate: (value) => (value === 'test' ? 'error' : null) })
    );
    await expect(act(() => sync.result.current.validate())).resolves.toBe('error');

    const async = renderHook(() => useField({ initialValue: 'test', validate: validateAsync }));
    let result: unknown;
    await act(async () => {
      const validate = async.result.current.validate();
      jest.advanceTimersByTime(1000);
      result = await validate;
    });
    expect(result).toBe('error');

    await act(() => async.result.current.setValue('new value'));
    await act(async () => {
      const validate = async.result.current.validate();
      jest.advanceTimersByTime(1000);
      result = await validate;
    });
    expect(result).toBe(null);
  });

  it('ignores a slower result for a previous value', async () => {
    const { result } = renderHook(() =>
      useField({
        initialValue: '',
        validateOnChange: true,
        validate: (value) => (value === 'test' ? validateAsync(value) : Promise.resolve(null)),
      })
    );

    act(() => result.current.setValue('test'));
    expect(result.current.isValidating).toBe(true);
    await act(async () => result.current.setValue('available'));
    expect(result.current.isValidating).toBe(false);
    await act(() => jest.advanceTimersByTimeAsync(1000));
    expect(result.current.error).toBeNull();
  });

  it('keeps validating while a newer request is pending', async () => {
    const { result } = renderHook(() =>
      useField({ initialValue: 'test', validate: validateAsync })
    );
    act(() => {
      void result.current.validate();
      jest.advanceTimersByTime(500);
      void result.current.validate();
    });
    await act(() => jest.advanceTimersByTimeAsync(500));
    expect(result.current.isValidating).toBe(true);
    expect(result.current.error).toBeNull();
    await act(() => jest.advanceTimersByTimeAsync(500));
    expect(result.current.isValidating).toBe(false);
    expect(result.current.error).toBe('error');
  });

  it.each(['reset', 'edit'])('discards a pending blur validation on %s', async (action) => {
    const { result } = renderHook(() =>
      useField({ initialValue: 'test', validateOnBlur: true, validate: validateAsync })
    );
    act(() => result.current.getInputProps().onBlur?.());
    expect(result.current.isValidating).toBe(true);
    act(() => (action === 'reset' ? result.current.reset() : result.current.setValue('updated')));
    expect(result.current.isValidating).toBe(false);
    await act(() => jest.advanceTimersByTimeAsync(1000));
    expect(result.current.error).toBeNull();
  });

  it.each(['validator', 'resolver'])('clears isValidating when the %s throws', async (source) => {
    const validate = jest
      .fn()
      .mockReturnValueOnce(validateAsync('test'))
      .mockImplementation(() => {
        if (source === 'validator') {
          throw new Error('failed');
        }
        return Promise.reject(new Error('failed'));
      });
    const { result } = renderHook(() =>
      useField({
        initialValue: 'test',
        validate,
        resolveValidationError: (error) => {
          throw error;
        },
      })
    );
    act(() => {
      void result.current.validate();
    });
    await act(async () => {
      await expect(result.current.validate()).rejects.toThrow('failed');
    });
    expect(result.current.isValidating).toBe(false);
    await act(() => jest.advanceTimersByTimeAsync(1000));
    expect(result.current.error).toBeNull();
  });

  it('allows editing when an effect resets the field on record changes', () => {
    const { result, rerender } = renderHook(
      ({ record }) => {
        const field = useField({ initialValue: '', validate: () => null });
        const { reset } = field;
        useEffect(() => reset(), [record, reset]);
        return field;
      },
      { initialProps: { record: 1 } }
    );
    act(() => result.current.setValue('test'));
    expect(result.current.getValue()).toBe('test');
    rerender({ record: 2 });
    expect(result.current.getValue()).toBe('');
  });

  it('works correctly with validators', async () => {
    const hook = renderHook(() =>
      useField({ initialValue: '', validate: isNotEmpty('test error') })
    );

    await act(() => hook.result.current.validate());
    expect(hook.result.current.error).toBe('test error');

    await act(() => hook.result.current.setValue('test'));
    await act(() => hook.result.current.validate());
    expect(hook.result.current.error).toBe(null);
  });

  it('validates field on value change if validateOnChange is set to true', async () => {
    const hook = renderHook(() =>
      useField({
        initialValue: 'test',
        validateOnChange: true,
        validate: (value) => (value === 'test' ? 'error' : null),
      })
    );

    await act(() => hook.result.current.getInputProps().onChange('new value'));
    expect(hook.result.current.error).toBe(null);

    act(() => hook.result.current.getInputProps().onChange('test'));
    expect(hook.result.current.error).toBe('error');
  });

  it('validate filed on blur if validateOnBlur is set to true', async () => {
    const hook = renderHook(() =>
      useField({
        initialValue: 'test',
        validateOnBlur: true,
        validate: (value) => (value === 'test' ? 'error' : null),
      })
    );

    await act(() => hook.result.current.getInputProps().onBlur?.());
    expect(hook.result.current.error).toBe('error');

    act(() => hook.result.current.getInputProps().onChange('new value'));
    await act(() => hook.result.current.getInputProps().onBlur?.());
    expect(hook.result.current.error).toBe(null);
  });
});
