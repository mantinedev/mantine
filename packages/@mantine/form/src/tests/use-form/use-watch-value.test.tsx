import { act, render, renderHook, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { z } from 'zod';
import {
  createFormContext,
  FormErrors,
  schemaResolver,
  useField,
  useForm,
  UseFormReturnType,
  useWatchValue,
} from '../../index';

type Equal<A, B> =
  (<T>() => T extends A ? 1 : 2) extends <T>() => T extends B ? 1 : 2 ? true : false;

function expectType<T extends true>(value?: T) {
  return value;
}

describe('@mantine/form/useWatchValue', () => {
  it('returns the initial value of the given path', () => {
    const formHook = renderHook(() =>
      useForm({ mode: 'uncontrolled', initialValues: { name: 'test' } })
    );

    const valueHook = renderHook(() => formHook.result.current.useWatchValue('name'));
    expect(valueHook.result.current).toBe('test');
  });

  it('returns updated value when the watched field changes with setFieldValue', () => {
    const formHook = renderHook(() =>
      useForm({ mode: 'uncontrolled', initialValues: { name: 'test' } })
    );

    const valueHook = renderHook(() => formHook.result.current.useWatchValue('name'));

    act(() => formHook.result.current.setFieldValue('name', 'updated'));
    expect(valueHook.result.current).toBe('updated');
  });

  it('does not rerender the component when another field changes', () => {
    const formHook = renderHook(() =>
      useForm({ mode: 'uncontrolled', initialValues: { name: 'test', area: 'area' } })
    );

    let renders = 0;
    renderHook(() => {
      renders += 1;
      return formHook.result.current.useWatchValue('name');
    });

    expect(renders).toBe(1);

    act(() => formHook.result.current.setFieldValue('area', 'updated'));
    expect(renders).toBe(1);

    act(() => formHook.result.current.setFieldValue('name', 'updated'));
    expect(renders).toBe(2);
  });

  it('returns updated value in controlled mode', () => {
    const formHook = renderHook(() =>
      useForm({ mode: 'controlled', initialValues: { name: 'test' } })
    );

    const valueHook = renderHook(() => formHook.result.current.useWatchValue('name'));
    expect(valueHook.result.current).toBe('test');

    act(() => formHook.result.current.setFieldValue('name', 'updated'));
    expect(valueHook.result.current).toBe('updated');
  });

  it('returns updated value when setValues is called', () => {
    const formHook = renderHook(() =>
      useForm({ mode: 'uncontrolled', initialValues: { name: 'test', area: 'area' } })
    );

    const valueHook = renderHook(() => formHook.result.current.useWatchValue('name'));

    act(() => formHook.result.current.setValues({ name: 'updated' }));
    expect(valueHook.result.current).toBe('updated');
  });

  it('returns updated value when initialize is called', () => {
    const formHook = renderHook(() => useForm<{ name: string }>({ mode: 'uncontrolled' }));

    const valueHook = renderHook(() => formHook.result.current.useWatchValue('name'));
    expect(valueHook.result.current).toBeUndefined();

    act(() => formHook.result.current.initialize({ name: 'initialized' }));
    expect(valueHook.result.current).toBe('initialized');
  });

  it('returns updated value when reset is called', () => {
    const formHook = renderHook(() =>
      useForm({ mode: 'uncontrolled', initialValues: { name: 'test' } })
    );

    const valueHook = renderHook(() => formHook.result.current.useWatchValue('name'));

    act(() => formHook.result.current.setFieldValue('name', 'updated'));
    expect(valueHook.result.current).toBe('updated');

    act(() => formHook.result.current.reset());
    expect(valueHook.result.current).toBe('test');
  });

  it('returns updated value when resetField is called', () => {
    const formHook = renderHook(() =>
      useForm({ mode: 'uncontrolled', initialValues: { name: 'test' } })
    );

    const valueHook = renderHook(() => formHook.result.current.useWatchValue('name'));

    act(() => formHook.result.current.setFieldValue('name', 'updated'));
    expect(valueHook.result.current).toBe('updated');

    act(() => formHook.result.current.resetField('name'));
    expect(valueHook.result.current).toBe('test');
  });

  it('returns updated value of an array path when list operations are performed', () => {
    const formHook = renderHook(() =>
      useForm({
        mode: 'uncontrolled',
        initialValues: { products: [{ name: 'phone' }] },
      })
    );

    const valueHook = renderHook(() => formHook.result.current.useWatchValue('products'));
    expect(valueHook.result.current).toStrictEqual([{ name: 'phone' }]);

    act(() => formHook.result.current.insertListItem('products', { name: 'tablet' }));
    expect(valueHook.result.current).toStrictEqual([{ name: 'phone' }, { name: 'tablet' }]);

    act(() => formHook.result.current.removeListItem('products', 0));
    expect(valueHook.result.current).toStrictEqual([{ name: 'tablet' }]);
  });

  it('returns updated value of a parent path when a nested field changes', () => {
    const formHook = renderHook(() =>
      useForm({
        mode: 'uncontrolled',
        initialValues: { person: { name: 'john' } },
      })
    );

    const valueHook = renderHook(() => formHook.result.current.useWatchValue('person'));

    act(() => formHook.result.current.setFieldValue('person.name', 'jane'));
    expect(valueHook.result.current).toStrictEqual({ name: 'jane' });
  });

  it('returns updated value of a nested path when the parent changes with cascadeUpdates', () => {
    const formHook = renderHook(() =>
      useForm({
        mode: 'uncontrolled',
        cascadeUpdates: true,
        initialValues: { person: { name: 'john' } },
      })
    );

    const valueHook = renderHook(() => formHook.result.current.useWatchValue('person.name'));

    act(() => formHook.result.current.setFieldValue('person', { name: 'jane' }));
    expect(valueHook.result.current).toBe('jane');
  });

  it('returns the value of the new path when the path argument changes', () => {
    const formHook = renderHook(() =>
      useForm({ mode: 'uncontrolled', initialValues: { name: 'test', area: 'area' } })
    );

    const valueHook = renderHook(({ path }) => formHook.result.current.useWatchValue(path), {
      initialProps: { path: 'name' },
    });

    expect(valueHook.result.current).toBe('test');

    valueHook.rerender({ path: 'area' });
    expect(valueHook.result.current).toBe('area');

    act(() => formHook.result.current.setFieldValue('area', 'updated'));
    expect(valueHook.result.current).toBe('updated');

    act(() => formHook.result.current.setFieldValue('name', 'ignored'));
    expect(valueHook.result.current).toBe('updated');
  });

  it('infers the return type from the given path', () => {
    const formHook = renderHook(() =>
      useForm({
        mode: 'uncontrolled',
        initialValues: {
          name: 'test',
          age: 21,
          person: { country: 'Poland' },
          products: [{ price: 100 }],
        },
      })
    );

    const valueHook = renderHook(() => ({
      name: formHook.result.current.useWatchValue('name') satisfies string,
      age: formHook.result.current.useWatchValue('age') satisfies number,
      country: formHook.result.current.useWatchValue('person.country') satisfies string,
      person: formHook.result.current.useWatchValue('person') satisfies { country: string },
      price: formHook.result.current.useWatchValue('products.0.price') satisfies number,
    }));

    expect(valueHook.result.current).toStrictEqual({
      name: 'test',
      age: 21,
      country: 'Poland',
      person: { country: 'Poland' },
      price: 100,
    });
  });

  it('rerenders a child component that is not rerendered by the form itself', async () => {
    function Watcher({ form }: { form: ReturnType<typeof useForm<{ name: string }>> }) {
      const name = form.useWatchValue('name');
      return <div data-testid="watched">{name}</div>;
    }

    function TestComponent() {
      const form = useForm({ mode: 'uncontrolled', initialValues: { name: '' } });
      return (
        <>
          <input {...form.getInputProps('name')} aria-label="name" />
          <Watcher form={form} />
        </>
      );
    }

    render(<TestComponent />);
    expect(screen.getByTestId('watched')).toHaveTextContent('');

    await userEvent.type(screen.getByLabelText('name'), 'test');
    expect(screen.getByTestId('watched')).toHaveTextContent('test');
  });

  it('switches subscription when the form instance changes', () => {
    const formA = renderHook(() =>
      useForm({ mode: 'uncontrolled', initialValues: { name: 'first' } })
    );
    const formB = renderHook(() =>
      useForm({ mode: 'uncontrolled', initialValues: { name: 'second' } })
    );

    const valueHook = renderHook(({ form }) => form.useWatchValue('name'), {
      initialProps: { form: formA.result.current },
    });

    expect(valueHook.result.current).toBe('first');

    valueHook.rerender({ form: formB.result.current });
    expect(valueHook.result.current).toBe('second');

    act(() => formA.result.current.setFieldValue('name', 'ignored'));
    expect(valueHook.result.current).toBe('second');

    act(() => formB.result.current.setFieldValue('name', 'updated'));
    expect(valueHook.result.current).toBe('updated');
  });
  it('keeps form.useWatchValue reference stable across renders and value changes', () => {
    const formHook = renderHook(() =>
      useForm({ mode: 'controlled', initialValues: { name: 'first' } })
    );

    const before = formHook.result.current.useWatchValue;
    formHook.rerender();
    expect(formHook.result.current.useWatchValue).toBe(before);

    act(() => formHook.result.current.setFieldValue('name', 'second'));
    expect(formHook.result.current.useWatchValue).toBe(before);
  });
});

describe('@mantine/form/useWatchValue (standalone)', () => {
  it('returns the initial value of the given path', () => {
    const formHook = renderHook(() =>
      useForm({ mode: 'uncontrolled', initialValues: { name: 'test' } })
    );

    const valueHook = renderHook(() => useWatchValue(formHook.result.current, 'name'));
    expect(valueHook.result.current).toBe('test');
  });

  it('returns updated value when the watched field changes with setFieldValue', () => {
    const formHook = renderHook(() =>
      useForm({ mode: 'uncontrolled', initialValues: { name: 'test', count: 1 } })
    );

    const nameHook = renderHook(() => useWatchValue(formHook.result.current, 'name'));
    const countHook = renderHook(() => useWatchValue(formHook.result.current, 'count'));

    act(() => formHook.result.current.setFieldValue('name', 'updated'));
    act(() => formHook.result.current.setFieldValue('count', (prev) => prev + 1));

    expect(nameHook.result.current).toBe('updated');
    expect(countHook.result.current).toBe(2);
  });

  it('does not rerender the component when another field changes in uncontrolled mode', () => {
    const formHook = renderHook(() =>
      useForm({ mode: 'uncontrolled', initialValues: { name: 'test', area: 'area' } })
    );

    let renders = 0;
    renderHook(() => {
      renders += 1;
      return useWatchValue(formHook.result.current, 'name');
    });

    expect(renders).toBe(1);

    act(() => formHook.result.current.setFieldValue('area', 'updated'));
    expect(renders).toBe(1);

    act(() => formHook.result.current.setFieldValue('name', 'test'));
    expect(renders).toBe(1);

    act(() => formHook.result.current.setFieldValue('name', 'updated'));
    expect(renders).toBe(2);
  });

  it('does not rerender the component when another field changes in controlled mode', () => {
    const formHook = renderHook(() =>
      useForm({ mode: 'controlled', initialValues: { name: 'test', area: 'area' } })
    );

    let renders = 0;
    const valueHook = renderHook(() => {
      renders += 1;
      return useWatchValue(formHook.result.current, 'name');
    });

    expect(valueHook.result.current).toBe('test');
    expect(renders).toBe(1);

    act(() => formHook.result.current.setFieldValue('area', 'updated'));
    expect(renders).toBe(1);

    act(() => formHook.result.current.setFieldValue('name', 'updated'));
    expect(valueHook.result.current).toBe('updated');
    expect(renders).toBe(2);
  });

  it('returns updated value when setValues is called and ignores unrelated setValues updates', () => {
    const formHook = renderHook(() =>
      useForm({ mode: 'uncontrolled', initialValues: { name: 'test', area: 'area' } })
    );

    let renders = 0;
    const valueHook = renderHook(() => {
      renders += 1;
      return useWatchValue(formHook.result.current, 'name');
    });

    expect(renders).toBe(1);

    act(() => formHook.result.current.setValues({ area: 'changed' }));
    expect(renders).toBe(1);
    expect(valueHook.result.current).toBe('test');

    act(() => formHook.result.current.setValues({ name: 'updated' }));
    expect(renders).toBe(2);
    expect(valueHook.result.current).toBe('updated');
  });

  it('returns updated value when initialize is called', () => {
    const formHook = renderHook(() => useForm<{ name: string }>({ mode: 'uncontrolled' }));

    const valueHook = renderHook(() => useWatchValue(formHook.result.current, 'name'));
    expect(valueHook.result.current).toBeUndefined();

    act(() => formHook.result.current.initialize({ name: 'initialized' }));
    expect(valueHook.result.current).toBe('initialized');
  });

  it('returns updated value when reset is called', () => {
    const formHook = renderHook(() =>
      useForm({ mode: 'uncontrolled', initialValues: { name: 'test' } })
    );

    const valueHook = renderHook(() => useWatchValue(formHook.result.current, 'name'));

    act(() => formHook.result.current.setFieldValue('name', 'updated'));
    expect(valueHook.result.current).toBe('updated');

    act(() => formHook.result.current.reset());
    expect(valueHook.result.current).toBe('test');
  });

  it('returns updated value when resetField is called', () => {
    const formHook = renderHook(() =>
      useForm({ mode: 'uncontrolled', initialValues: { name: 'test' } })
    );

    const valueHook = renderHook(() => useWatchValue(formHook.result.current, 'name'));

    act(() => formHook.result.current.setFieldValue('name', 'updated'));
    expect(valueHook.result.current).toBe('updated');

    act(() => formHook.result.current.resetField('name'));
    expect(valueHook.result.current).toBe('test');
  });

  it('returns updated value of an array path when list operations are performed', () => {
    const formHook = renderHook(() =>
      useForm({
        mode: 'uncontrolled',
        initialValues: { products: [{ name: 'phone' }] },
      })
    );

    const listHook = renderHook(() => useWatchValue(formHook.result.current, 'products'));
    const itemHook = renderHook(() => useWatchValue(formHook.result.current, 'products.0.name'));

    expect(listHook.result.current).toStrictEqual([{ name: 'phone' }]);
    expect(itemHook.result.current).toBe('phone');

    act(() => formHook.result.current.insertListItem('products', { name: 'tablet' }));
    expect(listHook.result.current).toStrictEqual([{ name: 'phone' }, { name: 'tablet' }]);

    act(() => formHook.result.current.reorderListItem('products', { from: 0, to: 1 }));
    expect(listHook.result.current).toStrictEqual([{ name: 'tablet' }, { name: 'phone' }]);
    expect(itemHook.result.current).toBe('tablet');

    act(() => formHook.result.current.replaceListItem('products', 0, { name: 'laptop' }));
    expect(listHook.result.current).toStrictEqual([{ name: 'laptop' }, { name: 'phone' }]);
    expect(itemHook.result.current).toBe('laptop');

    act(() => formHook.result.current.removeListItem('products', 0));
    expect(listHook.result.current).toStrictEqual([{ name: 'phone' }]);
    expect(itemHook.result.current).toBe('phone');
  });

  it('returns updated value of a parent path when a nested field changes', () => {
    const formHook = renderHook(() =>
      useForm({
        mode: 'uncontrolled',
        initialValues: { person: { name: 'john' } },
      })
    );

    const valueHook = renderHook(() => useWatchValue(formHook.result.current, 'person'));

    act(() => formHook.result.current.setFieldValue('person.name', 'jane'));
    expect(valueHook.result.current).toStrictEqual({ name: 'jane' });
  });

  it('returns updated value of a nested path when the parent changes with cascadeUpdates', () => {
    const formHook = renderHook(() =>
      useForm({
        mode: 'uncontrolled',
        cascadeUpdates: true,
        initialValues: { person: { name: 'john' } },
      })
    );

    const valueHook = renderHook(() => useWatchValue(formHook.result.current, 'person.name'));

    act(() => formHook.result.current.setFieldValue('person', { name: 'jane' }));
    expect(valueHook.result.current).toBe('jane');
  });

  it('returns the value of the new path when the path argument changes', () => {
    const formHook = renderHook(() =>
      useForm({ mode: 'uncontrolled', initialValues: { name: 'test', area: 'area' } })
    );

    let renders = 0;
    const valueHook = renderHook(
      ({ path }) => {
        renders += 1;
        return useWatchValue(formHook.result.current, path);
      },
      { initialProps: { path: 'name' } }
    );

    expect(valueHook.result.current).toBe('test');
    expect(renders).toBe(1);

    valueHook.rerender({ path: 'area' });
    expect(valueHook.result.current).toBe('area');
    expect(renders).toBe(2);

    act(() => formHook.result.current.setFieldValue('name', 'ignored'));
    expect(valueHook.result.current).toBe('area');
    expect(renders).toBe(2);

    act(() => formHook.result.current.setFieldValue('area', 'updated'));
    expect(valueHook.result.current).toBe('updated');
    expect(renders).toBe(3);
  });

  it('switches subscription when the form instance changes', () => {
    const formA = renderHook(() =>
      useForm({ mode: 'uncontrolled', initialValues: { name: 'first' } })
    );
    const formB = renderHook(() =>
      useForm({ mode: 'uncontrolled', initialValues: { name: 'second' } })
    );

    let renders = 0;
    const valueHook = renderHook(
      ({ form }) => {
        renders += 1;
        return useWatchValue(form, 'name');
      },
      { initialProps: { form: formA.result.current } }
    );

    expect(valueHook.result.current).toBe('first');
    expect(renders).toBe(1);

    valueHook.rerender({ form: formB.result.current });
    expect(valueHook.result.current).toBe('second');
    expect(renders).toBe(2);

    act(() => formA.result.current.setFieldValue('name', 'ignored'));
    expect(valueHook.result.current).toBe('second');
    expect(renders).toBe(2);

    act(() => formB.result.current.setFieldValue('name', 'updated'));
    expect(valueHook.result.current).toBe('updated');
    expect(renders).toBe(3);
  });

  it('works alongside form.watch on the same path when either unmounts', () => {
    const formHook = renderHook(() =>
      useForm({ mode: 'uncontrolled', initialValues: { name: 'initial' } })
    );
    const spy = jest.fn();

    const watchHook = renderHook(() => formHook.result.current.watch('name', spy));
    const valueHook = renderHook(() => useWatchValue(formHook.result.current, 'name'));

    act(() => formHook.result.current.setFieldValue('name', 'first'));
    expect(valueHook.result.current).toBe('first');
    expect(spy).toHaveBeenCalledTimes(1);

    watchHook.unmount();

    act(() => formHook.result.current.setFieldValue('name', 'second'));
    expect(valueHook.result.current).toBe('second');
    expect(spy).toHaveBeenCalledTimes(1);
  });

  it('works when called in the same component as useForm', async () => {
    function TestComponent() {
      const form = useForm({ mode: 'uncontrolled', initialValues: { name: '' } });
      const name = useWatchValue(form, 'name');

      return (
        <>
          <input {...form.getInputProps('name')} aria-label="name" />
          <div data-testid="watched">{name}</div>
        </>
      );
    }

    render(<TestComponent />);
    expect(screen.getByTestId('watched')).toHaveTextContent('');

    await userEvent.type(screen.getByLabelText('name'), 'hello');
    expect(screen.getByTestId('watched')).toHaveTextContent('hello');
  });

  it('supports multiple watchers on the same path when one unmounts', () => {
    const formHook = renderHook(() =>
      useForm({ mode: 'uncontrolled', initialValues: { name: 'initial' } })
    );

    const first = renderHook(() => useWatchValue(formHook.result.current, 'name'));
    const second = renderHook(() => useWatchValue(formHook.result.current, 'name'));

    first.unmount();

    act(() => formHook.result.current.setFieldValue('name', 'updated'));
    expect(second.result.current).toBe('updated');
  });

  it('supports watching fields whose names match Object.prototype properties', () => {
    const formHook = renderHook(() =>
      useForm({ mode: 'uncontrolled', initialValues: { toString: 'initial' } })
    );

    const valueHook = renderHook(() => useWatchValue(formHook.result.current, 'toString'));
    expect(valueHook.result.current).toBe('initial');

    act(() => formHook.result.current.setFieldValue('toString', 'updated'));
    expect(valueHook.result.current).toBe('updated');
  });

  it('works with a shallow copy of the form object', () => {
    const formHook = renderHook(() =>
      useForm({ mode: 'uncontrolled', initialValues: { name: 'initial' } })
    );

    const valueHook = renderHook(() => useWatchValue({ ...formHook.result.current }, 'name'));
    expect(valueHook.result.current).toBe('initial');

    act(() => formHook.result.current.setFieldValue('name', 'updated'));
    expect(valueHook.result.current).toBe('updated');
  });

  it('throws when called with an object that was not created by useForm', () => {
    expect(() => useWatchValue({} as any, 'name')).toThrow(
      '[@mantine/form] useWatchValue must be called with a form instance returned by useForm or useFormContext'
    );
  });

  it('rerenders a child component without rerendering the uncontrolled form parent', async () => {
    let parentRenders = 0;
    let watcherRenders = 0;

    function Watcher({ form }: { form: UseFormReturnType<{ name: string; other: string }> }) {
      watcherRenders += 1;
      const name = useWatchValue(form, 'name');
      return <div data-testid="watched">{name}</div>;
    }

    function TestComponent() {
      parentRenders += 1;
      const form = useForm({
        mode: 'uncontrolled',
        initialValues: { name: '', other: '' },
        initialDirty: { name: true, other: true },
        clearInputErrorOnChange: false,
      });
      return (
        <>
          <input {...form.getInputProps('name')} aria-label="name" />
          <input {...form.getInputProps('other')} aria-label="other" />
          <Watcher form={form} />
        </>
      );
    }

    render(<TestComponent />);
    expect(screen.getByTestId('watched')).toHaveTextContent('');
    expect(parentRenders).toBe(1);
    expect(watcherRenders).toBe(1);

    await userEvent.type(screen.getByLabelText('other'), 'abc');
    expect(parentRenders).toBe(1);
    expect(watcherRenders).toBe(1);

    await userEvent.type(screen.getByLabelText('name'), 'test');
    expect(screen.getByTestId('watched')).toHaveTextContent('test');
    expect(parentRenders).toBe(1);
    expect(watcherRenders).toBe(5);
  });

  it('works with createFormContext and useFormContext', async () => {
    interface FormValues {
      name: string;
      other: string;
    }

    const [FormProvider, useFormContext, useContextForm] = createFormContext<FormValues>();
    let watcherRenders = 0;

    function Watcher() {
      watcherRenders += 1;
      const form = useFormContext();
      const name = useWatchValue(form, 'name');
      expectType<Equal<typeof name, string>>();
      return <div data-testid="watched">{name}</div>;
    }

    function TestComponent() {
      const form = useContextForm({
        mode: 'uncontrolled',
        initialValues: { name: '', other: '' },
      });

      return (
        <FormProvider form={form}>
          <input {...form.getInputProps('name')} aria-label="name" />
          <input {...form.getInputProps('other')} aria-label="other" />
          <Watcher />
        </FormProvider>
      );
    }

    render(<TestComponent />);
    expect(screen.getByTestId('watched')).toHaveTextContent('');
    expect(watcherRenders).toBe(1);

    await userEvent.type(screen.getByLabelText('other'), 'x');
    const rendersAfterOtherDirty = watcherRenders;

    await userEvent.type(screen.getByLabelText('other'), 'yz');
    expect(watcherRenders).toBe(rendersAfterOtherDirty);

    await userEvent.type(screen.getByLabelText('name'), 'ok');
    expect(screen.getByTestId('watched')).toHaveTextContent('ok');
    expect(watcherRenders).toBeGreaterThan(rendersAfterOtherDirty);
  });

  it('infers exact return types matching form.useWatchValue across form configurations', () => {
    interface ComplexValues {
      name: string;
      age: number;
      email?: string;
      nickname: string | null;
      person: { country: string; address?: { zip: number } };
      products: { price: number; tags: string[] }[];
      pair: [string, number];
    }

    const initialValues: ComplexValues = {
      name: 'test',
      age: 21,
      nickname: null,
      person: { country: 'Poland' },
      products: [{ price: 100, tags: ['sale'] }],
      pair: ['first', 2],
    };

    const plainForm = renderHook(() => useForm({ mode: 'uncontrolled', initialValues }));
    const controlledForm = renderHook(() => useForm({ mode: 'controlled', initialValues }));
    const transformedForm = renderHook(() =>
      useForm({
        mode: 'uncontrolled',
        initialValues,
        transformValues: (values) => ({ upperName: values.name.toUpperCase() }),
      })
    );
    const syncRulesForm = renderHook(() =>
      useForm({
        mode: 'uncontrolled',
        initialValues,
        validate: { name: (value) => (value ? null : 'required') },
      })
    );
    const asyncRulesForm = renderHook(() =>
      useForm({
        mode: 'uncontrolled',
        initialValues,
        validate: { name: async (value) => (value ? null : 'required') },
      })
    );
    const syncFnForm = renderHook(() =>
      useForm({
        mode: 'uncontrolled',
        initialValues,
        validate: (values) => (values.name ? {} : { name: 'required' }),
      })
    );
    const asyncFnForm = renderHook(() =>
      useForm({
        mode: 'uncontrolled',
        initialValues,
        validate: async (values) => (values.name ? {} : { name: 'required' }),
      })
    );
    const zodSchema = z.object({ name: z.string() });
    const asyncSchemaForm = renderHook(() =>
      useForm({
        mode: 'uncontrolled',
        initialValues,
        validate: schemaResolver(zodSchema),
      })
    );
    const syncSchemaForm = renderHook(() =>
      useForm({
        mode: 'uncontrolled',
        initialValues,
        validate: schemaResolver(zodSchema, { sync: true }),
      })
    );
    const untypedForm = renderHook(() => useForm());

    const valueHook = renderHook(() => {
      const form = plainForm.result.current;

      const name = useWatchValue(form, 'name');
      const age = useWatchValue(form, 'age');
      const email = useWatchValue(form, 'email');
      const nickname = useWatchValue(form, 'nickname');
      const country = useWatchValue(form, 'person.country');
      const zip = useWatchValue(form, 'person.address.zip');
      const person = useWatchValue(form, 'person');
      const products = useWatchValue(form, 'products');
      const price = useWatchValue(form, 'products.0.price');
      const tag = useWatchValue(form, 'products.0.tags.0');
      const pairFirst = useWatchValue(form, 'pair.0');
      const pairSecond = useWatchValue(form, 'pair.1');

      const methodName = form.useWatchValue('name');
      const methodAge = form.useWatchValue('age');
      const methodEmail = form.useWatchValue('email');
      const methodZip = form.useWatchValue('person.address.zip');
      const methodPrice = form.useWatchValue('products.0.price');

      expectType<Equal<typeof name, string>>();
      expectType<Equal<typeof name, typeof methodName>>();
      expectType<Equal<typeof age, number>>();
      expectType<Equal<typeof age, typeof methodAge>>();
      expectType<Equal<typeof email, string | undefined>>();
      expectType<Equal<typeof email, typeof methodEmail>>();
      expectType<Equal<typeof nickname, string | null>>();
      expectType<Equal<typeof country, string>>();
      expectType<Equal<typeof zip, number | undefined>>();
      expectType<Equal<typeof zip, typeof methodZip>>();
      expectType<Equal<typeof person, { country: string; address?: { zip: number } }>>();
      expectType<Equal<typeof products, { price: number; tags: string[] }[]>>();
      expectType<Equal<typeof price, number>>();
      expectType<Equal<typeof price, typeof methodPrice>>();
      expectType<Equal<typeof tag, string>>();
      expectType<Equal<typeof pairFirst, string>>();
      expectType<Equal<typeof pairSecond, number>>();

      const controlledName = useWatchValue(controlledForm.result.current, 'name');
      const transformedName = useWatchValue(transformedForm.result.current, 'name');
      const syncRulesName = useWatchValue(syncRulesForm.result.current, 'name');
      const asyncRulesName = useWatchValue(asyncRulesForm.result.current, 'name');
      const syncFnName = useWatchValue(syncFnForm.result.current, 'name');
      const asyncFnName = useWatchValue(asyncFnForm.result.current, 'name');
      const asyncSchemaName = useWatchValue(asyncSchemaForm.result.current, 'name');
      const syncSchemaName = useWatchValue(syncSchemaForm.result.current, 'name');
      const explicitGenericName = useWatchValue<ComplexValues, 'name'>(
        asyncRulesForm.result.current,
        'name'
      );
      const untypedValue = useWatchValue(untypedForm.result.current, 'anything');

      expectType<Equal<typeof controlledName, string>>();
      expectType<Equal<typeof transformedName, string>>();
      expectType<Equal<typeof syncRulesName, string>>();
      expectType<Equal<typeof asyncRulesName, string>>();
      expectType<Equal<typeof syncFnName, string>>();
      expectType<Equal<typeof asyncFnName, string>>();
      expectType<Equal<typeof asyncSchemaName, string>>();
      expectType<Equal<typeof syncSchemaName, string>>();
      expectType<Equal<typeof explicitGenericName, string>>();
      expectType<Equal<typeof untypedValue, any>>();

      const unionPath = 'name' as 'name' | 'age';
      const unionValue = useWatchValue(form, unionPath);
      expectType<Equal<typeof unionValue, string | number>>();

      const dynamicPath: string = 'name';
      const dynamicValue = useWatchValue(form, dynamicPath);
      expectType<Equal<typeof dynamicValue, any>>();

      const unionForm:
        | UseFormReturnType<ComplexValues, ComplexValues, any>
        | UseFormReturnType<ComplexValues, ComplexValues, () => Promise<FormErrors>> =
        asyncFnForm.result.current;
      const unionFormName = useWatchValue(unionForm, 'name');
      expectType<Equal<typeof unionFormName, string>>();

      return { name, age, country, price, transformedName, asyncRulesName, asyncSchemaName };
    });

    expect(valueHook.result.current).toStrictEqual({
      name: 'test',
      age: 21,
      country: 'Poland',
      price: 100,
      transformedName: 'test',
      asyncRulesName: 'test',
      asyncSchemaName: 'test',
    });

    function _typeCheckGenericAndInvalidInputs() {
      function GenericWatcher<T extends { name: string }>({
        form,
      }: {
        form: UseFormReturnType<T>;
      }) {
        const val = useWatchValue(form, 'name');
        return val;
      }

      const field = useField({ initialValue: '' });
      // @ts-expect-error useWatchValue requires a form instance, not a field instance
      useWatchValue(field, 'name');
      // @ts-expect-error useWatchValue requires a form instance, not a plain object
      useWatchValue({ name: '' }, 'name');

      return GenericWatcher;
    }

    expect(_typeCheckGenericAndInvalidInputs).toBeDefined();
  });
});
