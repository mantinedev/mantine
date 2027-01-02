import { createFormStore } from '../../form-store/form-store';
import type { FormMode } from '../../types';

const modes: FormMode[] = ['controlled', 'uncontrolled'];

describe.each(modes)('field metadata (%s)', (mode) => {
  it('moves touched state and errors with each row and discards replaced rows', () => {
    const form = createFormStore({
      mode,
      initialValues: { group: { rows: ['A', 'B', 'C'] } },
      initialTouched: { 'group.rows.1': true, 'group.rows.10': true },
      initialErrors: { 'group.rows.1': 'B', other: 'unrelated' },
    });
    const read = () => [form.getValues().group.rows, form.getTouched(), form.getErrors()];
    form.insertListItem('group.rows', 'new', -1);
    form.reorderListItem('group.rows', { from: 1, to: 3 });
    expect(read()).toEqual([
      ['A', 'new', 'C', 'B'],
      { 'group.rows.3': true, 'group.rows.11': true },
      { 'group.rows.3': 'B', other: 'unrelated' },
    ]);
    form.removeListItem('group.rows', 0);
    expect(form.isTouched('group.rows.2')).toBe(true);
    expect(form.getErrors()['group.rows.2']).toBe('B');
    form.replaceListItem('group.rows', 2, 'replacement');
    expect(read()).toEqual([
      ['new', 'C', 'replacement'],
      { 'group.rows.10': true },
      { other: 'unrelated' },
    ]);
  });

  it('leaves metadata alone for absent lists or unchanged rows', () => {
    const onValuesChange = jest.fn();
    const form = createFormStore({
      mode,
      initialValues: { rows: ['A'] },
      onValuesChange,
      initialTouched: { 'rows.0': true },
      initialErrors: { 'rows.0': 'A', 'absent.0': 'absent' },
    });
    form.removeListItem('absent', 0);
    form.insertListItem('absent', 'new', 0);
    form.removeListItem('rows', 2);
    form.replaceListItem('rows', -1, 'x');
    form.replaceListItem('rows', 0, 'A');
    form.reorderListItem('rows', { from: 0, to: 0 });
    expect(form.getTouched()).toEqual({ 'rows.0': true });
    expect(form.getErrors()).toEqual({ 'rows.0': 'A', 'absent.0': 'absent' });
    expect(onValuesChange).not.toHaveBeenCalled();
  });

  it('discards in-flight results only for affected rows', async () => {
    const resolvers: Record<string, (message: string) => void> = {};
    const form = createFormStore({
      mode,
      initialValues: { rows: [{ name: 'A' }, { name: 'B' }] },
      validate: {
        rows: {
          name: (value: string) =>
            new Promise<string>((resolve) => {
              resolvers[value] = resolve;
            }),
        },
      },
    });
    const a = form.validateField('rows.0.name');
    const b = form.validateField('rows.1.name');
    form.insertListItem('rows', { name: 'new' }, 1);
    expect(form.isValidating('rows.0.name')).toBe(true);
    expect(form.isValidating('rows.1.name')).toBe(false);
    expect(form.isValidating('rows.2.name')).toBe(false);
    resolvers.A('A error');
    resolvers.B('B error');
    await Promise.all([a, b]);
    expect(form.getErrors()).toEqual({ 'rows.0.name': 'A error' });
    expect(form.isValidating()).toBe(false);
  });

  it('cancels queued validation for a replaced row without canceling its neighbor', () => {
    jest.useFakeTimers();
    try {
      const name = jest.fn((value: string) => `${value} error`);
      const form = createFormStore({
        mode,
        initialValues: { rows: [{ name: 'a' }, { name: 'b' }] },
        validate: { rows: { name } },
        validateInputOnChange: true,
        validateDebounce: 20,
      });
      form.setFieldValue('rows.0.name', 'A');
      form.setFieldValue('rows.1.name', 'B');
      form.replaceListItem('rows', 0, { name: 'new' });
      jest.advanceTimersByTime(1000);
      expect(name).toHaveBeenCalledTimes(1);
      expect(form.getErrors()).toEqual({ 'rows.1.name': 'B error' });
      expect(form.isValidating()).toBe(false);
    } finally {
      jest.useRealTimers();
    }
  });

  it('discards pending descendant checks when resetting a row', async () => {
    let complete!: (message: string) => void;
    const form = createFormStore({
      mode,
      initialValues: { rows: [{ name: 'saved' }] },
      validate: {
        rows: {
          name: () =>
            new Promise<string>((resolve) => {
              complete = resolve;
            }),
        },
      },
    });
    form.setFieldValue('rows.0.name', 'edit');
    const check = form.validateField('rows.0.name');
    form.resetField('rows.0');
    complete('old error');
    await check;
    expect(form.getErrors()).toEqual({});
    expect(form.isValidating()).toBe(false);
  });

  it('rebases calculated flags without losing manual dirty overrides', () => {
    const form = createFormStore({
      mode,
      initialValues: { name: 'before', bio: '', nested: { a: '', b: '' } },
      initialDirty: { 'nested.a': true },
    });
    expect(form.isDirty('nested.a')).toBe(true);
    form.setFieldValue('name', 'edited');
    form.setDirty((current) => ({ ...current, bio: true }));
    form.setInitialValues(form.getValues());
    expect(form.isDirty('name')).toBe(false);
    expect(form.isDirty('nested.a')).toBe(true);
    form.setFieldValue('nested.b', 'ignored');
    form.setDirty({ 'nested.b': false });
    expect(form.isDirty('nested.b')).toBe(false);
    form.setInitialValues({ ...form.getValues(), nested: { a: '', b: '' } });
    expect(form.isDirty()).toBe(false);
    form.setFieldValue('name', 'unsaved');
    form.initialize({ ...form.getValues(), name: 'loaded' });
    expect(form.isDirty('name')).toBe(false);
    expect(form.isDirty()).toBe(false);
    form.setFieldValue('name', 'new edit');
    form.initialize({ ...form.getValues() });
    expect(form.isDirty()).toBe(true);
  });

  it('keeps edits made during a save dirty after resetting the baseline to saved values', () => {
    const form = createFormStore({ mode, initialValues: { displayName: 'old', bio: 'bio' } });
    form.setFieldValue('displayName', 'saved');
    const saved = form.getValues();
    form.setFieldValue('displayName', 'new edit');
    form.resetDirty(saved);
    form.setFieldValue('bio', 'new bio');
    form.setFieldValue('bio', 'bio');
    expect(form.isDirty('displayName')).toBe(true);
    expect(form.isDirty()).toBe(true);
    form.resetField('displayName');
    expect(form.isDirty()).toBe(false);
  });

  it('restores an explicitly undefined initial value but leaves a missing initial field alone', () => {
    const form = createFormStore({ mode, initialValues: { nested: { value: undefined } } });
    form.setFieldValue('nested.value', 'edited');
    form.setFieldValue('nested.other', 'keep');
    form.resetField('nested.value');
    form.resetField('nested.other');
    expect(form.getValues()).toStrictEqual({ nested: { value: undefined, other: 'keep' } });
    expect(form.isDirty('nested.value')).toBe(false);
  });
});
