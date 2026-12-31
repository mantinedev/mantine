import { act, renderHook } from '@testing-library/react';
import { FormMode } from '../../types';
import { useForm } from '../../use-form';

function tests(mode: FormMode) {
  it('validates root property on change', async () => {
    const hook = renderHook(() =>
      useForm({
        mode,
        validateInputOnChange: true,
        initialValues: { a: '', b: '' },
        validate: {
          a: (value) => (value.length < 2 ? 'error-a' : null),
          b: (value) => (value.length < 2 ? 'error-b' : null),
        },
      })
    );

    expect(hook.result.current.errors).toStrictEqual({});

    await act(async () => {
      hook.result.current.setFieldValue('a', '1');
    });
    expect(hook.result.current.errors).toStrictEqual({ a: 'error-a' });

    await act(async () => {
      hook.result.current.setFieldValue('b', '1');
    });
    expect(hook.result.current.errors).toStrictEqual({ a: 'error-a', b: 'error-b' });

    await act(async () => {
      hook.result.current.setFieldValue('a', 'valid');
      hook.result.current.setFieldValue('b', 'valid');
    });

    expect(hook.result.current.errors).toStrictEqual({});
  });

  it.each(['sizes.2xl', 'sizes.2024'])('validates specified field %s', async (path) => {
    const hook = renderHook(() =>
      useForm({
        mode,
        validateInputOnChange: [path],
        initialValues: { sizes: { '2xl': 'valid', '2024': 'valid' } as Record<string, string> },
        validate: {
          sizes: {
            '2xl': (value) => (value.length < 2 ? 'error' : null),
            '2024': (value) => (value.length < 2 ? 'error' : null),
          },
        },
      })
    );

    await act(async () => {
      hook.result.current.setFieldValue(path, '1');
    });
    expect(hook.result.current.errors).toStrictEqual({ [path]: 'error' });
  });

  it('validates only specified fields', async () => {
    const hook = renderHook(() =>
      useForm({
        mode,
        validateInputOnChange: ['a'],
        initialValues: { a: '', b: '' },
        validate: {
          a: (value) => (value.length < 2 ? 'error-a' : null),
          b: (value) => (value.length < 2 ? 'error-b' : null),
        },
      })
    );

    expect(hook.result.current.errors).toStrictEqual({});

    await act(async () => {
      hook.result.current.setFieldValue('a', '1');
    });
    expect(hook.result.current.errors).toStrictEqual({ a: 'error-a' });

    await act(async () => {
      hook.result.current.setFieldValue('b', '1');
    });
    expect(hook.result.current.errors).toStrictEqual({ a: 'error-a' });

    await act(async () => {
      hook.result.current.setFieldValue('a', 'valid');
      hook.result.current.setFieldValue('b', 'valid');
    });

    expect(hook.result.current.errors).toStrictEqual({});
  });

  it('validates nested property on change', async () => {
    const hook = renderHook(() =>
      useForm({
        mode,
        validateInputOnChange: true,
        initialValues: { nested: { a: '', b: '' } },
        validate: {
          nested: {
            a: (value) => (value.length < 2 ? 'error-a' : null),
            b: (value) => (value.length < 2 ? 'error-b' : null),
          },
        },
      })
    );

    expect(hook.result.current.errors).toStrictEqual({});

    await act(async () => {
      hook.result.current.setFieldValue('nested.a', '1');
    });
    expect(hook.result.current.errors).toStrictEqual({ 'nested.a': 'error-a' });

    await act(async () => {
      hook.result.current.setFieldValue('nested.b', '1');
    });
    expect(hook.result.current.errors).toStrictEqual({
      'nested.a': 'error-a',
      'nested.b': 'error-b',
    });

    await act(async () => {
      hook.result.current.setFieldValue('nested.a', 'valid');
      hook.result.current.setFieldValue('nested.b', 'valid');
    });

    expect(hook.result.current.errors).toStrictEqual({});
  });
}

describe('@mantine/form/validateInputOnChange-controlled', () => {
  tests('controlled');
});

describe('@mantine/form/validateInputOnChange-uncontrolled', () => {
  tests('uncontrolled');
});
