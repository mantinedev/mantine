import { act } from '@testing-library/react';
import { createFormStore, type FormStore } from '../../form-store/form-store';
import type { FormErrors } from '../../types';

function pendingCheck() {
  let resolve!: (errors: FormErrors) => void;
  const promise = new Promise<FormErrors>((done) => {
    resolve = done;
  });
  return { promise, resolve };
}

describe('@mantine/form/whole-validation-metadata', () => {
  it.each<[string, (form: FormStore) => void]>([
    ['remove', (form) => form.removeListItem('rows', 1)],
    ['insert', (form) => form.insertListItem('rows', { name: 'new' }, 1)],
    ['reorder', (form) => form.reorderListItem('rows', { from: 1, to: 2 })],
    ['replace', (form) => form.replaceListItem('rows', 1, { name: 'new' })],
    ['resetField', (form) => form.resetField('rows.1')],
  ])('does not overwrite current row errors after %s', async (_, mutate) => {
    const whole = pendingCheck();
    const neighbor = pendingCheck();
    const form = createFormStore({
      initialValues: { rows: [{ name: 'unchanged' }, { name: 'initial' }, { name: 'B' }] },
      validate: jest.fn().mockReturnValueOnce(whole.promise).mockReturnValueOnce(neighbor.promise),
    });
    form.setFieldValue('rows.1.name', 'A');
    const wholeResult = form.validate();
    const fieldResult = form.validateField('rows.0.name');
    mutate(form);
    expect(form.isValidating('rows.0.name')).toBe(true);

    neighbor.resolve({ 'rows.0.name': 'Neighbor error' });
    await fieldResult;
    whole.resolve({ 'rows.1.name': 'A error' });
    expect(await wholeResult).toEqual({ hasErrors: true, errors: { 'rows.1.name': 'A error' } });
    expect(form.getErrors()).toEqual({ 'rows.0.name': 'Neighbor error' });
    expect(form.isValidating()).toBe(false);
  });

  it.each([true, false])(
    'resetField invalidates errors even without a value change (initial field: %s)',
    async (initialField) => {
      const check = pendingCheck();
      const form = createFormStore({
        initialValues: initialField ? { name: 'A' } : {},
        validate: () => check.promise,
      });
      if (!initialField) {
        form.setFieldValue('name', 'A');
      }
      const result = form.validate();
      form.resetField('name');
      check.resolve({ name: 'Old error' });
      await result;
      expect(form.getValues()).toEqual({ name: 'A' });
      expect(form.getErrors()).toEqual({});
      expect(form.isValidating()).toBe(false);
    }
  );

  it('returns errors for the submitted snapshot without attaching them to the remaining row', async () => {
    const check = pendingCheck();
    const rows = ['A', 'B'];
    const form = createFormStore({ initialValues: { rows }, validate: () => check.promise });
    const success = jest.fn();
    const failure = jest.fn();
    form.onSubmit(success, failure)();
    form.removeListItem('rows', 0);
    expect(form.isSubmitting()).toBe(true);
    await act(async () => check.resolve({ 'rows.0': 'A error' }));
    expect(success).not.toHaveBeenCalled();
    expect(failure).toHaveBeenCalledWith({ 'rows.0': 'A error' }, { rows: ['A', 'B'] }, undefined);
    expect(form.getErrors()).toEqual({});
    expect(form.isSubmitting()).toBe(false);
    expect(form.isValidating()).toBe(false);
  });

  it('lets only a newer validation publish errors and clear its validating state', async () => {
    const first = pendingCheck();
    const second = pendingCheck();
    const form = createFormStore({
      initialValues: { rows: ['A', 'B'] },
      validate: jest.fn().mockReturnValueOnce(first.promise).mockReturnValueOnce(second.promise),
    });
    const older = form.validate();
    form.removeListItem('rows', 0);
    const newer = form.validate();
    form.reorderListItem('rows', { from: 0, to: 0 });
    first.resolve({ 'rows.0': 'A error' });
    await older;
    expect(form.getErrors()).toEqual({});
    expect(form.isValidating()).toBe(true);
    second.resolve({ 'rows.0': 'B error' });
    await newer;
    expect(form.getErrors()).toEqual({ 'rows.0': 'B error' });
    expect(form.isValidating()).toBe(false);
  });
});
