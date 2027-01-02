import { act, renderHook } from '@testing-library/react';
import { z } from 'zod';
import { createFormContext } from '../../FormProvider/FormProvider';
import { schemaResolver } from '../../schema-resolver';
import type { FormFieldValidationResult, FormValidationResult, UseFormInput } from '../../types';
import { useForm as useStandaloneForm } from '../../use-form';
import { when } from '../../validators';

interface Values {
  name: string;
}

type Equal<A, B> =
  (<T>() => T extends A ? 1 : 2) extends <T>() => T extends B ? 1 : 2 ? true : false;

function expectType<T extends true>(value?: T) {
  return value;
}

describe('@mantine/form/form-context-types', () => {
  it('infers async return types from rules passed to useForm returned by createFormContext', async () => {
    const [FormProvider, , useForm] = createFormContext<Values>();

    const hook = renderHook(() =>
      useForm({
        initialValues: { name: '' },
        validate: { name: async (value) => (value === '' ? 'required' : null) },
      })
    );

    const validate = hook.result.current.validate;
    expectType<Equal<ReturnType<typeof validate>, Promise<FormValidationResult>>>();
    await act(async () => {
      const field = hook.result.current.validateField('name');
      expectType<Equal<typeof field, Promise<FormFieldValidationResult>>>();
      expect(await field).toMatchObject({ hasError: true });
    });

    let result!: Promise<FormValidationResult>;
    act(() => {
      result = hook.result.current.validate();
    });
    expect(result).toBeInstanceOf(Promise);
    expect((await act(() => result)).hasErrors).toBe(true);

    expect(<FormProvider form={hook.result.current}>content</FormProvider>).toBeDefined();
  });

  it('keeps sync return types for sync rules and forms without rules', () => {
    const [FormProvider, useFormContext, useForm] = createFormContext<Values>();

    const withRules = renderHook(() =>
      useForm({
        initialValues: { name: '' },
        validate: { name: (value) => (value === '' ? 'required' : null) },
      })
    );
    const withoutRules = renderHook(() => useForm({ initialValues: { name: '' } }));

    const validate = withRules.result.current.validate;
    const validateWithoutRules = withoutRules.result.current.validate;
    type ContextValidate = ReturnType<typeof useFormContext>['validate'];
    expectType<Equal<ReturnType<typeof validate>, FormValidationResult>>();
    expectType<Equal<ReturnType<typeof validateWithoutRules>, FormValidationResult>>();
    expectType<
      Equal<ReturnType<ContextValidate>, FormValidationResult | Promise<FormValidationResult>>
    >();

    act(() => {
      expect(withRules.result.current.validate().hasErrors).toBe(true);
      expect(withoutRules.result.current.validate().hasErrors).toBe(false);
    });
    expect(<FormProvider form={withRules.result.current}>content</FormProvider>).toBeDefined();
    expect(<FormProvider form={withoutRules.result.current}>content</FormProvider>).toBeDefined();
  });

  it('checks only the requested field or its descendants', async () => {
    const [FormProvider, , useForm] = createFormContext<{
      name: string;
      a: { b: { c: string } };
      other: string;
      tags: string[];
    }>();
    const { result } = renderHook(() =>
      useForm({
        initialValues: { name: '', a: { b: { c: '' } }, other: '', tags: ['one'] },
        validate: {
          name: () => 'required',
          a: { b: { c: async () => 'required' } },
          tags: () => 'invalid list',
        },
      })
    );

    await act(async () => {
      const whole = result.current.validate();
      const local = result.current.validateField('name');
      const nested = result.current.validateField('a.b.c');
      const parent = result.current.isValid('a.b');
      const missing = result.current.isValid('other');
      const tag = result.current.isValid('tags.0');
      const valid = result.current.isValid('name');
      expectType<Equal<typeof whole, FormValidationResult | Promise<FormValidationResult>>>();
      expectType<Equal<typeof local, FormFieldValidationResult>>();
      expectType<Equal<typeof nested, Promise<FormFieldValidationResult>>>();
      expectType<Equal<typeof parent, boolean | Promise<boolean>>>();
      expectType<Equal<typeof missing, boolean>>();
      expectType<Equal<typeof tag, boolean>>();
      expectType<Equal<typeof valid, boolean>>();
      expect(whole).toBeInstanceOf(Promise);
      expect(local.hasError).toBe(true);
      expect((await nested).hasError).toBe(true);
      expect(parent).toBeInstanceOf(Promise);
      expect(await parent).toBe(false);
      expect(missing).toBe(true);
      expect(tag).toBe(true);
      expect(valid).toBe(false);
      await whole;
    });
    expect(<FormProvider form={result.current}>content</FormProvider>).toBeDefined();
  });

  it('allows sync and async results from a conditional async rule', async () => {
    const [, , useForm] = createFormContext<Values>();
    const { result } = renderHook(() =>
      useForm({
        initialValues: { name: '' },
        validate: {
          name: when(
            (values: Values) => !!values.name,
            async () => 'taken'
          ),
        },
      })
    );

    await act(async () => {
      const skipped = result.current.validateField('name');
      expectType<
        Equal<typeof skipped, FormFieldValidationResult | Promise<FormFieldValidationResult>>
      >();
      expect(skipped).toStrictEqual({ hasError: false, error: null });
      result.current.setFieldValue('name', 'used');
      const checked = result.current.validate();
      expectType<Equal<typeof checked, FormValidationResult | Promise<FormValidationResult>>>();
      expect(checked).toBeInstanceOf(Promise);
      expect((await checked).errors).toStrictEqual({ name: 'taken' });
    });
  });

  it('infers transformed values and function-style async validation', () => {
    const [FormProvider, , useForm] = createFormContext<Values, { upper: string }>();

    const hook = renderHook(() =>
      useForm({
        initialValues: { name: '' },
        transformValues: (values) => ({ upper: values.name.toUpperCase() }),
        validate: async (values) => (values.name === '' ? { name: 'required' } : {}),
      })
    );

    const validate = hook.result.current.validate;
    expectType<Equal<ReturnType<typeof validate>, Promise<FormValidationResult>>>();
    expect(hook.result.current.getTransformedValues({ name: 'a' })).toStrictEqual({ upper: 'A' });
    expect(<FormProvider form={hook.result.current}>content</FormProvider>).toBeDefined();
  });

  it('uses the schema resolver return type for every path', async () => {
    const schema = z.object({ name: z.string() });
    const asyncForm = renderHook(() =>
      useStandaloneForm<Values>({ initialValues: { name: '' }, validate: schemaResolver(schema) })
    );
    const syncForm = renderHook(() =>
      useStandaloneForm<Values>({
        initialValues: { name: '' },
        validate: schemaResolver(schema, { sync: true }),
      })
    );
    const asyncValid = asyncForm.result.current.isValid('name');
    const syncValid = syncForm.result.current.isValid('name');
    expectType<Equal<typeof asyncValid, Promise<boolean>>>();
    expectType<Equal<typeof syncValid, boolean>>();
    expect(asyncValid).toBeInstanceOf(Promise);
    expect(await asyncValid).toBe(true);
    expect(syncValid).toBe(true);
  });

  it('allows either result when the input does not specify which rules are configured', async () => {
    const [, , useContextForm] = createFormContext<Values>();
    const { result } = renderHook(
      (options: UseFormInput<Values>) => ({
        standalone: useStandaloneForm<Values>(options),
        context: useContextForm(options),
      }),
      { initialProps: { initialValues: { name: '' }, validate: async () => ({}) } }
    );
    const valid = result.current.standalone.isValid();
    const contextValid = result.current.context.isValid();
    expectType<Equal<typeof valid, boolean | Promise<boolean>>>();
    expectType<Equal<typeof contextValid, boolean | Promise<boolean>>>();
    expect(valid).toBeInstanceOf(Promise);
    expect(contextValid).toBeInstanceOf(Promise);
    expect(await valid).toBe(true);
    expect(await contextValid).toBe(true);
  });
});
