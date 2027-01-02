import { act, renderHook } from '@testing-library/react';
import { createFormActions } from '../../actions';
import { useForm } from '../../use-form';

describe('@mantine/form/actions', () => {
  it('uses the latest validate rules when validate is called through form actions', () => {
    const formActions = createFormActions<{ name: string }>('actions-test-form');
    const initialProps: { validate: { name: () => string | null } } = {
      validate: { name: () => null },
    };

    const hook = renderHook(
      ({ validate }) =>
        useForm({ name: 'actions-test-form', initialValues: { name: '' }, validate }),
      { initialProps }
    );

    hook.rerender({ validate: { name: () => 'Required' } });
    act(() => formActions.validate());

    expect(hook.result.current.errors).toStrictEqual({ name: 'Required' });
  });
});
