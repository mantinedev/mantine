import { validateFieldValue } from './validate-field-value';

describe('@mantine/form/validate-field-value', () => {
  it('validates root field with rules record', async () => {
    expect(
      await validateFieldValue(
        'a',
        { a: (value) => (value === 1 ? 'error-a' : null) },
        { a: 1, b: 2 }
      )
    ).toStrictEqual({ hasError: true, error: 'error-a' });
  });

  it('validates field with function', async () => {
    expect(await validateFieldValue('a', () => ({ a: 'error-a' }), { a: 1, b: 2 })).toStrictEqual({
      hasError: true,
      error: 'error-a',
    });

    expect(await validateFieldValue('b', () => ({ a: 'error-a' }), { a: 1, b: 2 })).toStrictEqual({
      hasError: false,
      error: null,
    });
  });

  it('validates nested field with rules record', async () => {
    expect(
      await validateFieldValue(
        'a.b',
        { a: { b: (value) => (value === 1 ? 'error-b' : null) } },
        { a: { b: 1 } }
      )
    ).toStrictEqual({ hasError: true, error: 'error-b' });
  });

  it('validates parent of nested field with rules record', async () => {
    expect(
      await validateFieldValue(
        'a',
        { a: { b: (value) => (value === 1 ? 'error-b' : null) } },
        { a: [{ b: 2 }, { b: 1 }] }
      )
    ).toStrictEqual({ hasError: true, error: 'error-b' });
  });

  it('validates array field with rules record', async () => {
    expect(
      await validateFieldValue(
        'a.1.b',
        { a: { b: (value) => (value === 1 ? 'error-b' : null) } },
        { a: [{ b: 2 }, { b: 1 }, { b: 3 }] }
      )
    ).toStrictEqual({ hasError: true, error: 'error-b' });
  });

  it('does not pass a list item to a rule for the list', () => {
    const names = jest.fn((items: string[]) => (items.includes('') ? 'Missing name' : null));
    const username = jest.fn(async () => 'Taken');
    const rules = { names, username };
    const values = { names: [''], username: '' };
    expect(validateFieldValue('names', rules, values)).toStrictEqual({
      hasError: true,
      error: 'Missing name',
    });
    expect(validateFieldValue('names.0', rules, values)).toStrictEqual({
      hasError: false,
      error: null,
    });
    expect(names).toHaveBeenCalledTimes(1);
    expect(username).not.toHaveBeenCalled();
  });

  it('reports descendant errors for a row without checking other rows', async () => {
    const name = jest.fn(async (value: string) => (value ? null : 'Required'));
    const values = { rows: [{ name: 'First' }, { name: '' }] };
    expect(await validateFieldValue('rows.1', { rows: { name } }, values)).toStrictEqual({
      hasError: true,
      error: 'Required',
    });
    expect(name).toHaveBeenCalledTimes(1);
    expect(name).toHaveBeenCalledWith('', values, 'rows.1.name', expect.any(AbortSignal));
  });

  it.each([0, ''])('retains the error %p from sync and async rules', async (error) => {
    const expected = { hasError: true, error };
    const values = { name: '' };
    expect(validateFieldValue('name', { name: () => error }, values)).toStrictEqual(expected);
    expect(await validateFieldValue('name', { name: async () => error }, values)).toStrictEqual(
      expected
    );
    expect(validateFieldValue('name', () => ({ name: error }), values)).toStrictEqual(expected);
  });
});
