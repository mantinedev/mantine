import { formRootRule, validateValues } from './validate-values';

describe('@mantine/form/validate-values', () => {
  it('returns correct results if form does not have any errors', async () => {
    expect(
      await validateValues(
        {
          a: (value) => (value === 1 ? null : 'error-a'),
          b: (value) => (value === 1 ? null : 'error-b'),
        },
        { a: 1, b: 1 }
      )
    ).toStrictEqual({ hasErrors: false, errors: {} });
  });

  it('validates values with function', async () => {
    expect(
      await validateValues(() => ({ a: 'error-a', b: 'error-b' }), { a: 1, b: 2 })
    ).toStrictEqual({
      hasErrors: true,
      errors: { a: 'error-a', b: 'error-b' },
    });
  });

  it('correctly handles empty errors with validate function', async () => {
    expect(await validateValues(() => ({}), { a: 1, b: 2 })).toStrictEqual({
      hasErrors: false,
      errors: {},
    });
  });

  it('calls validate function with values', async () => {
    const spy = jest.fn();
    await validateValues(spy, { a: 1, b: 2 });
    expect(spy).toHaveBeenCalledWith({ a: 1, b: 2 });
  });

  it('validates values with rules record (root properties)', async () => {
    expect(
      await validateValues(
        {
          a: (value) => (value < 2 ? 'error-a' : null),
          b: (value) => (value === '' ? null : 'error-b'),
          c: (_value, values) => (values.b === '' ? 'error-c' : null),
        },
        { a: 1, b: '', c: '' }
      )
    ).toStrictEqual({
      hasErrors: true,
      errors: { a: 'error-a', c: 'error-c' },
    });
  });

  it('validates lists values with rules record (root properties)', async () => {
    expect(
      await validateValues(
        {
          a: (value) => (value < 2 ? 'error-a' : null),
          b: (value) => (value.length === 0 ? 'error-b' : null),
          c: (value) => (value.length === 0 ? 'error-c' : null),
        },
        { a: 1, b: [], c: [1, 2, 3] }
      )
    ).toStrictEqual({
      hasErrors: true,
      errors: { a: 'error-a', b: 'error-b' },
    });
  });

  it('validates values with rules record (within list)', async () => {
    expect(
      await validateValues(
        {
          a: (value) => (value < 2 ? 'error-a' : null),
          b: {
            c: (value) => (value < 2 ? 'error-c' : null),
            d: (value) => (value === '' ? 'error-d' : null),
          },
        },
        {
          a: 1,
          b: [
            { c: 1, d: '' },
            { c: 2, d: '1' },
            { c: 1, d: '1' },
            { c: 3, d: '' },
          ],
        }
      )
    ).toStrictEqual({
      hasErrors: true,
      errors: {
        a: 'error-a',
        'b.0.c': 'error-c',
        'b.0.d': 'error-d',
        'b.2.c': 'error-c',
        'b.3.d': 'error-d',
      },
    });
  });

  it('validates values with rules record (within object)', async () => {
    expect(
      await validateValues(
        {
          a: {
            b: (value) => (value === 1 ? 'error-b' : null),
            c: {
              d: (value) => (value === 1 ? 'error-d' : null),
            },
          },
        },
        { a: { b: 1, c: { d: 1 } } }
      )
    ).toStrictEqual({
      hasErrors: true,
      errors: {
        'a.b': 'error-b',
        'a.c.d': 'error-d',
      },
    });
  });

  it('validates nested lists correctly', async () => {
    expect(
      await validateValues(
        {
          a: {
            b: {
              c: (value) => (value < 2 ? 'error-c' : null),
            },
          },
        },
        { a: [{ b: [{ c: 1 }, { c: 2 }] }, { b: [{ c: 3 }, { c: 1 }] }] }
      )
    ).toStrictEqual({
      hasErrors: true,
      errors: {
        'a.0.b.0.c': 'error-c',
        'a.1.b.1.c': 'error-c',
      },
    });
  });

  it('validates mixed nested lists and objects', async () => {
    expect(
      await validateValues(
        {
          a: {
            b: {
              c: {
                d: {
                  e: (value) => (value !== 1 ? 'error-e' : null),
                },
              },
            },
          },
        },
        {
          a: {
            b: [{ c: { d: { e: 1 } } }, { c: { d: { e: 2 } } }],
          },
        }
      )
    ).toStrictEqual({
      hasErrors: true,
      errors: {
        'a.b.1.c.d.e': 'error-e',
      },
    });
  });

  it('validates values based their path', async () => {
    expect(
      await validateValues(
        { a: { b: { c: (_value, _values, path) => (path === 'a.b.0.c' ? 'error' : null) } } },
        { a: { b: [{ c: 1 }, { c: 2 }] } }
      )
    ).toStrictEqual({
      hasErrors: true,
      errors: {
        'a.b.0.c': 'error',
      },
    });
  });

  it('supports formRootRule in nested objects', async () => {
    expect(
      await validateValues(
        { a: { [formRootRule]: (value) => (value.b === 0 ? 'error' : null) } },
        { a: { b: 0 } }
      )
    ).toStrictEqual({
      hasErrors: true,
      errors: { a: 'error' },
    });

    expect(
      await validateValues(
        {
          a: {
            b: {
              [formRootRule]: (value) => (value.c === 0 ? 'error' : null),
            },
          },
        },
        { a: { b: { c: 0 } } }
      )
    ).toStrictEqual({
      hasErrors: true,
      errors: { 'a.b': 'error' },
    });

    expect(
      await validateValues(
        { a: { [formRootRule]: (value) => (value.b === 0 ? 'error' : null) } },
        { a: { b: 1 } }
      )
    ).toStrictEqual({
      hasErrors: false,
      errors: {},
    });
  });

  it('supports formRootRule in nested lists', async () => {
    expect(
      await validateValues(
        { a: { [formRootRule]: (value) => (value.length === 2 ? 'error' : null) } },
        { a: [{ b: 0 }, { b: 1 }] }
      )
    ).toStrictEqual({
      hasErrors: true,
      errors: { a: 'error' },
    });

    expect(
      await validateValues(
        { a: { [formRootRule]: (value) => (value.length === 2 ? 'error' : null) } },
        { a: [{ b: 0 }] }
      )
    ).toStrictEqual({
      hasErrors: false,
      errors: {},
    });
  });

  it('calls list formRootRule once per validation', async () => {
    const rootRule = jest.fn(() => null);
    const asyncRootRule = jest.fn(async () => null);

    validateValues({ a: { [formRootRule]: rootRule } }, { a: [{ b: 0 }, { b: 1 }] });
    expect(rootRule).toHaveBeenCalledTimes(1);

    await validateValues({ a: { [formRootRule]: asyncRootRule } }, { a: [{ b: 0 }] });
    expect(asyncRootRule).toHaveBeenCalledTimes(1);
  });

  it('keeps errors of async rules in rule order', async () => {
    const result = await validateValues(
      {
        username: async () => 'Username is taken',
        email: () => 'Invalid email',
        items: { name: async () => 'Required' },
      },
      { username: 'admin', email: '', items: [{ name: '' }] }
    );

    expect(Object.keys(result.errors)).toStrictEqual(['username', 'email', 'items.0.name']);
  });

  it('runs the root rule without running child rules for a missing object', () => {
    const name = jest.fn(() => 'Required');
    const root = jest.fn(() => 'Choose a person');
    const rules = { person: { name, [formRootRule]: root } };
    for (const person of [null, undefined]) {
      const values: { person?: { name: string } | null } = { person };
      expect(validateValues(rules, values)).toStrictEqual({
        hasErrors: true,
        errors: { person: 'Choose a person' },
      });
      expect(root).toHaveBeenLastCalledWith(person, values, 'person', expect.any(AbortSignal));
    }
    expect(root).toHaveBeenCalledTimes(2);
    expect(name).not.toHaveBeenCalled();
  });

  it('observes sibling rejections while nested validation is pending', async () => {
    let finish!: (result: string) => void;
    let fail!: (reason: Error) => void;
    const nested = new Promise<string>((resolve) => {
      finish = resolve;
    });
    const sibling = new Promise<string>((_, reject) => {
      fail = reject;
    });
    const then = jest.spyOn(sibling, 'then');
    const result = validateValues(
      { nested: { name: () => nested }, sibling: () => sibling },
      { nested: { name: '' }, sibling: '' }
    );
    await Promise.resolve();
    const observed = then.mock.calls.some(([, onRejected]) => typeof onRejected === 'function');
    fail(new Error('Taken'));
    finish('Required');
    const { errors } = await result;
    expect(observed).toBe(true);
    expect(Object.entries(errors)).toStrictEqual([
      ['nested.name', 'Required'],
      ['sibling', 'Taken'],
    ]);
  });
});
