import { getSafeId } from './get-safe-id';

const TEST_ERROR = 'test-error';

describe('@mantine/utils/Tabs/get-safe-id', () => {
  it('returns correct id', () => {
    expect(getSafeId('test-tab', TEST_ERROR)('react')).toBe('test-tab-react');
  });

  it('preserves valid id tokens including literal percent sequences', () => {
    const factory = getSafeId('test-tab', TEST_ERROR);
    for (const value of ['产品说明', 'a/b', '20%', 'a%20b', 'a%2520b']) {
      expect(factory(value)).toBe(`test-tab-${value}`);
    }
  });

  it('generates distinct single tokens for ASCII whitespace and literal escapes', () => {
    const values = ['a b', 'a\tb', 'a\nb', 'a\fb', 'a\rb', 'a%20b', 'a%2520b', 'a %20', 'a%20 '];
    const ids = values.map(getSafeId('test-panel', TEST_ERROR));

    expect(ids.join('')).not.toMatch(/[\t\n\f\r ]/);
    expect(new Set(ids).size).toBe(values.length);
  });

  it('throws if value was not provided', () => {
    const factory = getSafeId('test', TEST_ERROR);
    expect(() => factory(undefined as any)).toThrow(new Error(TEST_ERROR));
    expect(() => factory(null as any)).toThrow(new Error(TEST_ERROR));
    expect(() => factory('')).toThrow(new Error(TEST_ERROR));
    expect(() => factory(1 as any)).toThrow(new Error(TEST_ERROR));
    expect(() => factory({} as any)).toThrow(new Error(TEST_ERROR));
    expect(() => factory('  \n')).toThrow(new Error(TEST_ERROR));
  });
});
