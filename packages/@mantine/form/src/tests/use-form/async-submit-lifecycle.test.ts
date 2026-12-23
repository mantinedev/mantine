import { startTransition, useState } from 'react';
import { act, renderHook } from '@testing-library/react';
import { useForm } from '../../use-form';

function deferred<T>() {
  let resolve!: (value: T) => void;
  let reject!: (error: Error) => void;
  const promise = new Promise<T>((done, fail) => {
    resolve = done;
    reject = fail;
  });
  return { promise, resolve, reject };
}

describe('@mantine/form/async-submit-lifecycle', () => {
  it('provides the current transform to the enhancer of a cached field', () => {
    const enhanceGetInputProps = ({
      form,
    }: {
      form: { getTransformedValues: () => { account: string } };
    }) => ({ title: form.getTransformedValues().account });
    const { result, rerender } = renderHook(
      (account) =>
        useForm({
          initialValues: { amount: 12 },
          transformValues: (values) => ({ ...values, account }),
          enhanceGetInputProps,
        }),
      { initialProps: 'A' }
    );

    expect(result.current.getField('amount').getInputProps()).toMatchObject({ title: 'A' });
    rerender('B');
    expect(result.current.getField('amount').getInputProps()).toMatchObject({ title: 'B' });
  });

  it('keeps callbacks from the committed form during a suspended render', () => {
    const pending = deferred<void>();
    const onChange = jest.fn();
    const { result } = renderHook(() => {
      const [account, setAccount] = useState('A');
      const form = useForm({
        mode: 'controlled',
        initialValues: { amount: 12 },
        transformValues: (values) => ({ ...values, account }),
        onValuesChange: () => onChange(account),
      });
      if (account === 'B') {
        throw pending.promise;
      }
      return { form, setAccount };
    });

    act(() => startTransition(() => result.current.setAccount('B')));
    expect(result.current.form.getTransformedValues()).toEqual({ amount: 12, account: 'A' });
    act(() => result.current.form.setFieldValue('amount', 20));
    expect(onChange).toHaveBeenCalledWith('A');
  });

  it('uses the submission transform that was active when validation started', async () => {
    const pending = deferred<null>();
    const success = jest.fn();
    const { result, rerender } = renderHook(
      (account) =>
        useForm({
          initialValues: { amount: 12 },
          validate: { amount: () => pending.promise },
          transformValues: (values) => ({ ...values, account }),
        }),
      { initialProps: 'A' }
    );

    act(() => result.current.onSubmit(success)());
    rerender('B');
    await act(async () => pending.resolve(null));
    expect(success).toHaveBeenCalledWith({ amount: 12, account: 'A' }, undefined);
    expect(result.current.getTransformedValues()).toEqual({ amount: 12, account: 'B' });
  });

  it('only dispatches the latest submission when two invalid submissions overlap', async () => {
    const first = deferred<string>();
    const second = deferred<string>();
    const validate = jest
      .fn()
      .mockReturnValueOnce(first.promise)
      .mockReturnValueOnce(second.promise);
    const { result } = renderHook(() =>
      useForm({ initialValues: { name: '' }, validate: { name: validate } })
    );
    const success = jest.fn();
    const failure = jest.fn();
    const submit = result.current.onSubmit(success, failure);

    act(() => {
      submit();
      submit();
    });
    await act(async () => first.resolve('Required'));
    expect(success).not.toHaveBeenCalled();
    expect(failure).not.toHaveBeenCalled();
    expect(result.current.submitting).toBe(true);

    await act(async () => second.resolve('Required'));
    expect(success).not.toHaveBeenCalled();
    expect(failure).toHaveBeenCalledTimes(1);
    expect(result.current.submitting).toBe(false);
  });

  it.each(['validate', 'reset'] as const)(
    '%s supersedes pending submit validation',
    async (action) => {
      const check = deferred<string>();
      const rule = jest.fn().mockReturnValueOnce(check.promise).mockReturnValue('Latest');
      const { result } = renderHook(() =>
        useForm({ initialValues: { name: '' }, validate: { name: rule } })
      );
      const success = jest.fn();
      const failure = jest.fn();

      act(() => result.current.onSubmit(success, failure)());
      act(() => {
        result.current[action]();
      });
      expect(result.current.submitting).toBe(false);
      await act(async () => check.resolve('Obsolete'));
      expect(success).not.toHaveBeenCalled();
      expect(failure).not.toHaveBeenCalled();
      expect(result.current.errors).toEqual(action === 'reset' ? {} : { name: 'Latest' });
      expect(result.current.validating).toBe(false);
    }
  );

  it.each([null, 'Taken'])(
    'passes the validated snapshot to the callback for result %s',
    async (error) => {
      const check = deferred<string | null>();
      const { result } = renderHook(() =>
        useForm({
          initialValues: { name: 'Alice' },
          validate: { name: () => check.promise },
          transformValues: ({ name }) => name.toUpperCase(),
        })
      );
      const success = jest.fn();
      const failure = jest.fn();

      act(() => result.current.onSubmit(success, failure)());
      act(() => result.current.setFieldValue('name', 'Bob'));
      await act(async () => check.resolve(error));
      expect(failure.mock.calls).toEqual(
        error ? [[{ name: error }, { name: 'Alice' }, undefined]] : []
      );
      expect(success.mock.calls).toEqual(error ? [] : [['ALICE', undefined]]);
      expect(result.current.getValues().name).toBe('Bob');
    }
  );

  it('keeps the latest submit handler in charge of submitting state', async () => {
    const first = deferred<void>();
    const second = deferred<void>();
    const { result } = renderHook(() => useForm());
    act(() => result.current.onSubmit(() => first.promise)());
    act(() => result.current.onSubmit(() => second.promise)());
    await act(async () => first.resolve());
    expect(result.current.submitting).toBe(true);
    await act(async () => second.reject(new Error('Network error')));
    expect(result.current.submitting).toBe(false);
  });

  it('clears submitting and validating when form validation rejects', async () => {
    const check = deferred<Record<string, string>>();
    const { result } = renderHook(() => useForm({ validate: () => check.promise }));
    const success = jest.fn();
    act(() => result.current.onSubmit(success)());
    await act(async () => check.reject(new Error('Network error')));
    expect(success).not.toHaveBeenCalled();
    expect(result.current.submitting).toBe(false);
    expect(result.current.validating).toBe(false);
  });

  it.each(['field', 'form'])(
    'clears %s validating when a synchronous check supersedes an async one',
    async (scope) => {
      const check = deferred<null>();
      const { result } = renderHook(() =>
        useForm({
          initialValues: { name: 'Alice' },
          validate: { name: (name) => (name ? check.promise : 'Required') },
        })
      );
      const validate = () =>
        scope === 'field' ? result.current.validateField('name') : result.current.validate();
      act(() => {
        validate();
      });
      expect(result.current.validating).toBe(true);
      act(() => result.current.setFieldValue('name', ''));
      act(() => {
        validate();
      });
      expect(result.current.validating).toBe(false);
      expect(result.current.isValidating('name')).toBe(false);
      await act(async () => check.resolve(null));
      expect(result.current.errors).toEqual({ name: 'Required' });
    }
  );

  it.each([
    ['validation-failed', false, null, false],
    ['validation-failed', false, 'Required', true],
    ['validation-failed', true, null, true],
    ['validation-failed', true, 'Required', true],
    ['never', true, 'Required', false],
    ['always', false, null, true],
  ] as const)(
    'sets %s preventDefault before returning (async: %s, error: %s)',
    async (mode, asyncRule, error, prevented) => {
      const check = deferred<string | null>();
      const { result } = renderHook(() =>
        useForm({
          initialValues: { name: '' },
          onSubmitPreventDefault: mode,
          validate: { name: () => (asyncRule ? check.promise : error) },
        })
      );
      const event = { preventDefault: jest.fn() };
      const success = jest.fn();
      const failure = jest.fn();
      act(() => result.current.onSubmit(success, failure)(event as any));
      expect(event.preventDefault).toHaveBeenCalledTimes(prevented ? 1 : 0);
      await act(async () => check.resolve(error));
      expect(event.preventDefault).toHaveBeenCalledTimes(prevented ? 1 : 0);
      expect(error ? failure : success).toHaveBeenCalledTimes(1);
    }
  );
});
