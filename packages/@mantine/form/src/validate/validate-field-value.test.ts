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

  it('does not call array rule with the value of array item', async () => {
    const rule = jest.fn((value: string[]) => (value.includes('') ? 'error-a' : null));

    expect(await validateFieldValue('a.0', { a: rule }, { a: ['1', '2'] })).toStrictEqual({
      hasError: false,
      error: null,
    });
    expect(rule.mock.calls.every(([value]) => Array.isArray(value))).toBe(true);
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
});
