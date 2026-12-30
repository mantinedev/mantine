import { shallowEqual } from './shallow-equal';

describe('@mantine/hooks/shallow-equal', () => {
  it('correctly compares primitive types', () => {
    expect(shallowEqual(1, 1)).toBe(true);
    expect(shallowEqual(-1.0001, -1.0001)).toBe(true);
    expect(shallowEqual('test', 'test')).toBe(true);
    expect(shallowEqual(1, 2)).toBe(false);
    expect(shallowEqual(undefined, undefined)).toBe(true);
    expect(shallowEqual(null, null)).toBe(true);
  });

  it('correctly compares object and array type', () => {
    const object = { a: 1, b: 2, c: { a: 1 } };
    const list = [1, 2, 3];
    const test = { a: 1 };
    expect(shallowEqual([1, 2, 3], [1, 2, 3])).toBe(true);
    expect(shallowEqual([1, 2, 3], list)).toBe(true);
    expect(shallowEqual([1, 2, 3, test], [1, 2, 3, test])).toBe(true);
    expect(shallowEqual([1, 2, 3, test], [...list, test])).toBe(true);
    expect(shallowEqual([1, 2, 3, test], [1, 2, 3, { a: 1 }])).toBe(false);
    expect(shallowEqual([1, 2, 3, 4], list)).toBe(false);
    expect(shallowEqual(object, object)).toBe(true);
    expect(shallowEqual(object, { a: 1, b: 2, c: { a: 1 } })).toBe(false);
  });

  it('compares own keys instead of inherited keys', () => {
    const withInheritedKey = Object.assign(Object.create({ a: 1 }), { b: 2 });

    expect(shallowEqual({ a: 1 }, withInheritedKey)).toBe(false);
    expect(shallowEqual(withInheritedKey, { a: 1 })).toBe(false);
  });

  it('compares dates by time', () => {
    expect(shallowEqual(new Date(2024, 0, 1), new Date(2024, 0, 1))).toBe(true);
    expect(shallowEqual(new Date(2024, 0, 1), new Date(2024, 0, 2))).toBe(false);
    expect(shallowEqual(new Date(NaN), new Date(NaN))).toBe(true);
    expect(shallowEqual(new Date(2024, 0, 1), {})).toBe(false);
    expect(shallowEqual({}, new Date(2024, 0, 1))).toBe(false);
  });

  it('compares maps by entries', () => {
    const value = { a: 1 };
    expect(shallowEqual(new Map([['a', value]]), new Map([['a', value]]))).toBe(true);
    expect(shallowEqual(new Map([['a', value]]), new Map([['a', { a: 1 }]]))).toBe(false);
    expect(shallowEqual(new Map([['a', undefined]]), new Map([['b', undefined]]))).toBe(false);
    expect(shallowEqual(new Map([['a', 1]]), new Map())).toBe(false);
    expect(shallowEqual(new Map(), {})).toBe(false);
  });

  it('compares sets by values', () => {
    expect(shallowEqual(new Set([1, 2]), new Set([2, 1]))).toBe(true);
    expect(shallowEqual(new Set([1, 2]), new Set([1, 3]))).toBe(false);
    expect(shallowEqual(new Set([1]), new Set([1, 2]))).toBe(false);
    expect(shallowEqual(new Set(), new Map())).toBe(false);
  });

  it.each([
    ['getTime', () => new Date(1)],
    ['get', () => new Map([['a', 1]])],
    ['has', () => new Map([['a', 1]])],
    ['has', () => new Set([1])],
  ])('compares own properties that shadow %s', (key, create) => {
    const initial = Object.assign(create(), { [key]: 'one' });
    expect(shallowEqual(initial, Object.assign(create(), { [key]: 'one' }))).toBe(true);
    expect(shallowEqual(initial, Object.assign(create(), { [key]: 'two' }))).toBe(false);
  });

  it('does not throw for proxies without native collection slots', () => {
    const first = new Proxy(new Map([['a', 1]]), {});
    const second = new Proxy(new Map([['a', 2]]), {});
    expect(shallowEqual(first, second)).toBe(false);
  });

  it('uses the actual collection size when size is shadowed', () => {
    const first = Object.defineProperty(new Set([1]), 'size', { value: 2 });
    expect(shallowEqual(first, new Set([1, 2]))).toBe(false);
  });

  it('does not reorder access-ordered maps during comparison', () => {
    class AccessOrderedMap extends Map<string, number> {
      override get(key: string) {
        const value = super.get(key);
        if (value !== undefined) {
          this.delete(key);
          this.set(key, value);
        }
        return value;
      }
    }

    const map = new AccessOrderedMap([
      ['a', 1],
      ['b', 2],
    ]);
    expect(
      shallowEqual(
        new Map([
          ['b', 2],
          ['a', 1],
        ]),
        map
      )
    ).toBe(true);
    expect(Array.from(map.keys())).toEqual(['a', 'b']);
  });

  it.each([
    ['dates', () => new Date(1)],
    ['maps', () => new Map([['a', 1]])],
    ['sets', () => new Set([1])],
  ])('compares own keys of %s with the same contents', (_name, create) => {
    const utc = Object.assign(create(), { zone: 'UTC' });
    expect(shallowEqual(utc, Object.assign(create(), { zone: 'UTC' }))).toBe(true);
    expect(shallowEqual(utc, Object.assign(create(), { zone: 'America/New_York' }))).toBe(false);
    expect(shallowEqual(utc, create())).toBe(false);
    expect(shallowEqual(create(), utc)).toBe(false);
  });
});
