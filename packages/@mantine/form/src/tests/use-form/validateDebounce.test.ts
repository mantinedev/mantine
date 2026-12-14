import { act, renderHook } from '@testing-library/react';
import { FormMode } from '../../types';
import { useForm } from '../../use-form';

describe('@mantine/form/validateDebounce', () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('correctly debounces validation and clears previous timer on rapid value changes', () => {
    const validateSpy = jest.fn().mockReturnValue(null);

    const hook = renderHook(() =>
      useForm({
        initialValues: { name: '' },
        validateInputOnChange: true,
        validateDebounce: 100,
        validate: {
          name: validateSpy,
        },
      })
    );

    act(() => {
      hook.result.current.setFieldValue('name', 'a');
    });

    // Advance time slightly, but not enough to trigger validation
    act(() => {
      jest.advanceTimersByTime(50);
    });
    expect(validateSpy).not.toHaveBeenCalled();

    // Type a second character - this should clear the first timer
    act(() => {
      hook.result.current.setFieldValue('name', 'ab');
    });

    // Advance time past the original 100ms mark from the first keystroke (total time: 110ms)
    act(() => {
      jest.advanceTimersByTime(60);
    });
    // If the debounce failed to clear the timer, the validation for 'a' would have fired here.
    expect(validateSpy).not.toHaveBeenCalled();

    // Now advance time fully past the second keystroke's debounce window (total time: 150ms)
    act(() => {
      jest.advanceTimersByTime(50);
    });
    expect(validateSpy).toHaveBeenCalledTimes(1);
    expect(validateSpy).toHaveBeenLastCalledWith(
      'ab',
      expect.anything(),
      'name',
      expect.anything()
    );
  });
});

function listTests(mode: FormMode) {
  const renderListForm = () =>
    renderHook(() =>
      useForm({
        mode,
        initialValues: { a: [{ b: 'x' }, { b: 'x' }, { b: 'x' }], c: 'x' },
        validateInputOnChange: true,
        validateDebounce: 300,
        validate: {
          a: { b: (value) => (value ? null : 'required') },
          c: (value) => (value ? null : 'required'),
        },
      })
    );

  it('validates the moved field when an item before it is removed', () => {
    const hook = renderListForm();

    act(() => hook.result.current.setFieldValue('a.1.b', ''));
    act(() => hook.result.current.removeListItem('a', 0));
    act(() => jest.advanceTimersByTime(300));

    expect(hook.result.current.errors).toStrictEqual({ 'a.0.b': 'required' });
  });

  it('does not validate a field of a removed item', () => {
    const hook = renderListForm();

    act(() => hook.result.current.setFieldValue('a.2.b', ''));
    act(() => hook.result.current.removeListItem('a', 2));
    act(() => jest.advanceTimersByTime(300));

    expect(hook.result.current.errors).toStrictEqual({});
  });

  it('validates the moved field when an item is inserted before it', () => {
    const hook = renderListForm();

    act(() => hook.result.current.setFieldValue('a.0.b', ''));
    act(() => hook.result.current.insertListItem('a', { b: 'x' }, 0));
    act(() => jest.advanceTimersByTime(300));

    expect(hook.result.current.errors).toStrictEqual({ 'a.1.b': 'required' });
  });

  it('validates the moved field when an item is reordered', () => {
    const hook = renderListForm();

    act(() => hook.result.current.setFieldValue('a.0.b', ''));
    act(() => hook.result.current.reorderListItem('a', { from: 0, to: 2 }));
    act(() => jest.advanceTimersByTime(300));

    expect(hook.result.current.errors).toStrictEqual({ 'a.2.b': 'required' });
  });

  it('keeps the remaining debounce time of moved and unrelated fields', () => {
    const hook = renderListForm();

    act(() => hook.result.current.setFieldValue('a.1.b', ''));
    act(() => hook.result.current.setFieldValue('c', ''));
    act(() => jest.advanceTimersByTime(200));
    act(() => hook.result.current.removeListItem('a', 0));
    act(() => jest.advanceTimersByTime(99));
    expect(hook.result.current.errors).toStrictEqual({});

    act(() => jest.advanceTimersByTime(1));
    expect(hook.result.current.errors).toStrictEqual({ 'a.0.b': 'required', c: 'required' });
  });

  it('moves pending validation only inside the changed nested list', () => {
    const hook = renderHook(() =>
      useForm({
        mode,
        initialValues: {
          a: [{ b: [{ c: 'x' }, { c: 'x' }] }, { b: [{ c: 'x' }, { c: 'x' }] }],
        },
        validateInputOnChange: true,
        validateDebounce: 300,
        validate: { a: { b: { c: (value) => (value ? null : 'required') } } },
      })
    );

    act(() => hook.result.current.setFieldValue('a.0.b.1.c', ''));
    act(() => hook.result.current.setFieldValue('a.1.b.1.c', ''));
    act(() => hook.result.current.removeListItem('a.1.b', 0));
    act(() => jest.advanceTimersByTime(300));

    expect(hook.result.current.errors).toStrictEqual({
      'a.0.b.1.c': 'required',
      'a.1.b.0.c': 'required',
    });
  });
}

describe('@mantine/form/validateDebounce-lists-controlled', () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  listTests('controlled');
});

describe('@mantine/form/validateDebounce-lists-uncontrolled', () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  listTests('uncontrolled');
});
