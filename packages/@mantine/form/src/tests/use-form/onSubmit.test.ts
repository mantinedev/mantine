import { act, renderHook } from '@testing-library/react';
import { FormMode } from '../../types';
import { useForm } from '../../use-form';

const getFormEvent = () => ({ preventDefault: jest.fn() }) as any;

function tests(mode: FormMode) {
  it('does not submit invalid values when async validation overlaps', async () => {
    const { result } = renderHook(() =>
      useForm({
        mode,
        initialValues: { name: '' },
        validate: { name: async (name) => (name ? null : 'required') },
      })
    );
    const success = jest.fn();
    const failure = jest.fn();
    const submit = result.current.onSubmit(success, failure);

    await act(async () => {
      submit();
      submit();
    });

    expect(success).not.toHaveBeenCalled();
    expect(failure).toHaveBeenCalledTimes(2);
    expect(result.current.errors).toEqual({ name: 'required' });
  });

  it('settles superseded validation even if the aborted rule stops responding', async () => {
    let calls = 0;
    const { result } = renderHook(() =>
      useForm({
        mode,
        initialValues: { name: 'Sam' },
        validate: {
          name: () => (++calls === 1 ? new Promise<null>(() => {}) : Promise.resolve(null)),
        },
      })
    );
    const success = jest.fn();
    const submit = result.current.onSubmit(success);
    await act(async () => {
      submit();
      submit();
    });

    expect(success).toHaveBeenCalledTimes(2);
    expect(result.current.submitting).toBe(false);
  });

  it('does not submit reset values or restore errors from pending validations', async () => {
    const { result } = renderHook(() =>
      useForm({
        mode,
        initialValues: { name: '' },
        validate: { name: async (name) => (name ? null : 'required') },
      })
    );
    const success = jest.fn();
    await act(async () => {
      result.current.setFieldValue('name', 'Sam');
      result.current.onSubmit(success)();
      result.current.validate();
      result.current.reset();
    });
    expect(success).not.toHaveBeenCalled();
    expect(result.current.submitting).toBe(false);

    await act(async () => {
      result.current.validate();
      result.current.reset();
    });
    expect(result.current.errors).toEqual({});
  });

  it('returns the active validation result when a rule starts another validation', async () => {
    let nested: (() => void) | undefined;
    const { result } = renderHook(() =>
      useForm({
        mode,
        initialValues: { name: '' },
        validate: {
          name: async () => {
            if (nested) {
              const run = nested;
              nested = undefined;
              run();
              return null;
            }
            return 'required';
          },
        },
      })
    );
    nested = () => result.current.validate();
    const settled = jest.fn();
    await act(async () => {
      result.current.validate().then(settled);
    });
    expect(settled).toHaveBeenCalledWith({ hasErrors: true, errors: { name: 'required' } });
    expect(result.current.validating).toBe(false);
  });

  it('ignores pending submissions after resetting to the original values reference', async () => {
    const { result } = renderHook(() =>
      useForm({
        mode,
        initialValues: { name: '' },
        validate: { name: async (name) => (name ? null : 'required') },
      })
    );
    const success = jest.fn();
    await act(async () => {
      result.current.onSubmit(success)();
      result.current.setFieldValue('name', 'Sam');
      result.current.validate();
      result.current.reset();
    });
    expect(success).not.toHaveBeenCalled();
    expect(result.current.submitting).toBe(false);
  });

  it('clears submitting on reset when an aborted validation cannot finish', async () => {
    const { result } = renderHook(() =>
      useForm({
        mode,
        initialValues: { name: 'Sam' },
        validate: { name: () => new Promise<null>(() => {}) },
      })
    );
    act(() => {
      result.current.onSubmit(jest.fn())();
      result.current.validate();
      result.current.reset();
    });
    expect(result.current.submitting).toBe(false);
    expect(result.current.validating).toBe(false);
  });

  it('keeps submitting active until the handler for the updated values finishes', async () => {
    const { result } = renderHook(() =>
      useForm({ mode, initialValues: { name: '' }, validate: { name: async () => null } })
    );
    let finish: () => void;
    const success = jest.fn(() => new Promise<void>((resolve) => (finish = resolve)));
    await act(async () => {
      result.current.onSubmit(success)();
      result.current.setFieldValue('name', 'Sam');
      result.current.onSubmit(success)();
    });
    expect(success).toHaveBeenCalledTimes(1);
    expect(result.current.submitting).toBe(true);
    await act(async () => finish());
    expect(result.current.submitting).toBe(false);
  });

  it('uses a nested sync validation error instead of the outer success', async () => {
    let calls = 0;
    const { result } = renderHook(() =>
      useForm({
        mode,
        initialValues: { name: '' },
        validate: {
          name: () => {
            calls += 1;
            if (calls === 1) {
              return Promise.resolve(null);
            }
            if (calls === 2) {
              run();
              return null;
            }
            return 'required';
          },
        },
      })
    );
    const run = (): void => {
      result.current.validate();
    };
    const success = jest.fn();
    await act(async () => {
      result.current.onSubmit(success)();
      run();
    });
    expect(success).not.toHaveBeenCalled();
    expect(result.current.errors).toEqual({ name: 'required' });
  });

  it('calls handleSubmit with values and event when all values are valid', async () => {
    const hook = renderHook(() =>
      useForm({ mode, initialValues: { banana: 'test banana', apple: 'test apple' } })
    );

    const event = getFormEvent();
    const handleSubmit = jest.fn();
    const handleValidationFailure = jest.fn();

    await act(async () =>
      hook.result.current.onSubmit(handleSubmit, handleValidationFailure)(event)
    );

    expect(event.preventDefault).toHaveBeenCalled();

    expect(handleValidationFailure).not.toHaveBeenCalled();
    expect(handleSubmit).toHaveBeenCalledWith(
      { banana: 'test banana', apple: 'test apple' },
      event
    );
  });

  it('calls handleValidationFailure when values are not valid', async () => {
    const hook = renderHook(() =>
      useForm({
        mode,
        initialValues: {
          banana: '',
          orange: '',
        },

        validate: {
          banana: (value) => (value !== 'test-banana' ? 'invalid banana' : null),
          orange: (value) => (value !== 'test-orange' ? 'invalid orange' : null),
        },
      })
    );

    const event = getFormEvent();
    const handleSubmit = jest.fn();
    const handleValidationFailure = jest.fn();

    await act(async () =>
      hook.result.current.onSubmit(handleSubmit, handleValidationFailure)(event)
    );

    expect(handleSubmit).not.toHaveBeenCalled();
    expect(handleValidationFailure).toHaveBeenCalledWith(
      {
        banana: 'invalid banana',
        orange: 'invalid orange',
      },
      {
        banana: '',
        orange: '',
      },
      event
    );
    expect(hook.result.current.errors).toStrictEqual({
      banana: 'invalid banana',
      orange: 'invalid orange',
    });

    act(() => hook.result.current.setValues({ banana: 'test-banana', orange: 'test-orange' }));
    await act(async () => hook.result.current.onSubmit(handleSubmit)(event));

    expect(handleSubmit).toHaveBeenCalledWith(
      { banana: 'test-banana', orange: 'test-orange' },
      event
    );
  });

  it('allows to call onSubmit without event', async () => {
    const hook = renderHook(() => useForm({ mode, initialValues: { a: 1 } }));
    const handleSubmit = jest.fn();
    await act(async () => hook.result.current.onSubmit(handleSubmit)());
    expect(handleSubmit).toHaveBeenCalledWith({ a: 1 }, undefined);
  });
}

describe('@mantine/form/onSubmit-controlled', () => {
  tests('controlled');
});

describe('@mantine/form/onSubmit-uncontrolled', () => {
  tests('uncontrolled');
});
