import { act, renderHook } from '@testing-library/react';
import { useForm } from '../../use-form';

describe('@mantine/form/validateDebounce', () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  describe.each(['controlled', 'uncontrolled'] as const)('%s list validation', (mode) => {
    const initialValues = {
      items: [
        { id: 1, name: 'one' },
        { id: 2, name: 'two' },
        { id: 3, name: 'three' },
      ],
    };
    const options = { mode, initialValues, validateDebounce: 100, validateInputOnChange: true };
    const validate = { items: { name: (name: string) => (name ? null : 'Required') } };

    it('keeps the remaining delay when an edited row moves more than once', () => {
      const { result } = renderHook(() => useForm({ ...options, validate }));
      act(() => {
        result.current.setFieldValue('items.1.name', '');
        jest.advanceTimersByTime(80);
        result.current.removeListItem('items', 0);
        result.current.insertListItem('items', { id: 4, name: 'four' }, 0);
        result.current.reorderListItem('items', { from: 1, to: 2 });
        jest.advanceTimersByTime(19);
      });
      expect(result.current.errors).toEqual({});
      act(() => jest.advanceTimersByTime(1));
      expect(result.current.errors).toEqual({ 'items.2.name': 'Required' });
    });

    it('cancels only the removed row and preserves the validation of its successor', () => {
      const { result } = renderHook(() => useForm({ ...options, validate }));
      act(() => {
        result.current.setFieldValue('items.1.name', '');
        result.current.setFieldValue('items.2.name', '');
        result.current.removeListItem('items', 1);
        jest.advanceTimersByTime(100);
      });
      expect(result.current.errors).toEqual({ 'items.1.name': 'Required' });
    });

    it('validates changes made by watchers at their new index', () => {
      const { result } = renderHook(() => {
        const form = useForm({ ...options, validate });
        form.watch('items.0.id', () => form.setFieldValue('items.0.name', ''));
        return form;
      });
      act(() => {
        result.current.removeListItem('items', 0);
        jest.advanceTimersByTime(100);
      });
      expect(result.current.errors).toEqual({ 'items.0.name': 'Required' });
    });

    it('keeps validations in place when no row is removed', () => {
      const { result } = renderHook(() => useForm({ ...options, validate }));
      act(() => {
        result.current.setFieldValue('items.1.name', '');
        result.current.removeListItem('items', -1);
        jest.advanceTimersByTime(100);
      });
      expect(result.current.errors).toEqual({ 'items.1.name': 'Required' });
    });

    it('clears the moved validating flag after a synchronous result supersedes a request', async () => {
      const name = (value: string) => (value ? Promise.resolve('Taken') : 'Required');
      const { result } = renderHook(() => useForm({ ...options, validate: { items: { name } } }));
      await act(async () => {
        result.current.setFieldValue('items.1.name', 'taken');
        jest.advanceTimersByTime(100);
        result.current.removeListItem('items', 0);
        result.current.setFieldValue('items.0.name', '');
        jest.advanceTimersByTime(100);
      });
      expect(result.current.errors).toEqual({ 'items.0.name': 'Required' });
      expect(result.current.isValidating()).toBe(false);
    });

    it('discards both queued and in-flight validation of a removed row', async () => {
      const name = jest.fn(async () => 'Stale');
      const { result } = renderHook(() => useForm({ ...options, validate: { items: { name } } }));
      await act(async () => {
        result.current.setFieldValue('items.0.name', 'first');
        jest.advanceTimersByTime(100);
        result.current.setFieldValue('items.0.name', 'second');
        result.current.removeListItem('items', 0);
        jest.advanceTimersByTime(100);
      });
      expect(name).toHaveBeenCalledTimes(1);
      expect(result.current.errors).toEqual({});
      expect(result.current.isValidating()).toBe(false);
    });

    it('keeps an active validation attached to its row when inserting before it', async () => {
      const { result } = renderHook(() =>
        useForm({ ...options, validate: { items: { name: async () => 'Taken' } } })
      );
      await act(async () => {
        result.current.setFieldValue('items.0.name', 'taken');
        jest.advanceTimersByTime(100);
        result.current.insertListItem('items', { id: 4, name: 'four' }, 0);
        expect(result.current.isValidating('items.1.name')).toBe(true);
      });
      expect(result.current.errors).toEqual({ 'items.1.name': 'Taken' });
      expect(result.current.isValidating()).toBe(false);
    });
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
