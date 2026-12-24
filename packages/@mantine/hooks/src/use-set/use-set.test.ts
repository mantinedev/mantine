import { useEffect } from 'react';
import { act, renderHook } from '@testing-library/react';
import { useSet } from './use-set';

describe('@mantine/hooks/use-set', () => {
  it('has correct initial state', () => {
    const hook = renderHook(() => useSet([1, 2]));
    expect(hook.result.current.has(1)).toBe(true);
    expect(hook.result.current.has(2)).toBe(true);
  });

  it('adds values', () => {
    const hook = renderHook(() => useSet());
    act(() => hook.result.current.add(1));
    act(() => hook.result.current.add(2));
    expect(hook.result.current.has(1)).toBe(true);
    expect(hook.result.current.has(2)).toBe(true);
  });

  it('deletes values', () => {
    const hook = renderHook(() => useSet([1, 2]));
    act(() => hook.result.current.delete(1));
    expect(hook.result.current.has(1)).toBe(false);
    expect(hook.result.current.has(2)).toBe(true);
  });

  it('clears set', () => {
    const hook = renderHook(() => useSet([1, 2]));
    act(() => hook.result.current.clear());
    expect(hook.result.current.has(1)).toBe(false);
    expect(hook.result.current.has(2)).toBe(false);
  });

  it('unions with another set and does not mutate the original set', () => {
    const hook = renderHook(() => useSet([1, 2]));
    const otherSet = new Set([2, 3, 4]);
    const unionResult = hook.result.current.union(otherSet);

    expect(unionResult.has(1)).toBe(true);
    expect(unionResult.has(2)).toBe(true);
    expect(unionResult.has(3)).toBe(true);
    expect(unionResult.has(4)).toBe(true);
    expect(unionResult.size).toBe(4);
  });

  it('intersects with another set and does not mutate the original set', () => {
    const hook = renderHook(() => useSet([1, 2, 3]));
    const otherSet = new Set([2, 3, 4, 5]);
    const intersectionResult = hook.result.current.intersection(otherSet);

    expect(intersectionResult.has(1)).toBe(false);
    expect(intersectionResult.has(2)).toBe(true);
    expect(intersectionResult.has(3)).toBe(true);
    expect(intersectionResult.has(4)).toBe(false);
    expect(intersectionResult.has(5)).toBe(false);
    expect(intersectionResult.size).toBe(2);

    expect(hook.result.current.has(1)).toBe(true);
    expect(hook.result.current.has(2)).toBe(true);
    expect(hook.result.current.has(3)).toBe(true);
    expect(hook.result.current.size).toBe(3);
  });

  it('uses the smaller operand for intersection order and the current set on ties', () => {
    const hook = renderHook(() => useSet([1, 2, 3]));
    const { intersection } = hook.result.current;
    const other = new Map([
      [3, 'three'],
      [1, 'one'],
    ]);

    expect([...intersection(other)]).toEqual([3, 1]);
    expect([...intersection(new Set([3, 1]))]).toEqual([3, 1]);
    other.set(4, 'four');
    expect([...intersection(other)]).toEqual([1, 3]);
    act(() => hook.result.current.add(4));
    expect([...intersection(other)]).toEqual([3, 1, 4]);
  });

  it('tests membership against one snapshot without enumerating a larger operand', () => {
    const hook = renderHook(() => useSet([1, 2, 3]));
    const other = {
      size: 4,
      values: new Set([1, 2, 3, 4]),
      get has() {
        const snapshot = new Set(this.values);
        return function (this: { values: Set<number> }, value: number) {
          this.values.clear();
          return snapshot.has(value);
        };
      },
      keys: () => {
        throw new Error('Unexpected enumeration');
      },
    };

    expect([...hook.result.current.intersection(other)]).toEqual([1, 2, 3]);
  });

  it('reads each lazy key only once when intersecting with a smaller set-like object', () => {
    const hook = renderHook(() => useSet([1, 2, 3]));
    const values = [1, 4];
    const other = {
      size: values.length,
      has: (value: number) => values.includes(value),
      keys: () => ({
        next: () => ({
          done: values.length === 0,
          get value() {
            return values.shift();
          },
        }),
      }),
    };

    expect([...hook.result.current.intersection(other)]).toEqual([1]);
  });

  it('finds difference with another set', () => {
    const hook = renderHook(() => useSet([1, 2, 3, 4]));
    const otherSet = new Set([3, 4, 5, 6]);
    const differenceResult = hook.result.current.difference(otherSet);

    expect(differenceResult.has(1)).toBe(true);
    expect(differenceResult.has(2)).toBe(true);
    expect(differenceResult.has(3)).toBe(false);
    expect(differenceResult.has(4)).toBe(false);
    expect(differenceResult.size).toBe(2);
  });

  it('finds symmetric difference with another set', () => {
    const hook = renderHook(() => useSet([1, 2, 3]));
    const otherSet = new Set([3, 4, 5]);
    const symmetricDifferenceResult = hook.result.current.symmetricDifference(otherSet);

    expect(symmetricDifferenceResult.has(1)).toBe(true);
    expect(symmetricDifferenceResult.has(2)).toBe(true);
    expect(symmetricDifferenceResult.has(3)).toBe(false);
    expect(symmetricDifferenceResult.has(4)).toBe(true);
    expect(symmetricDifferenceResult.has(5)).toBe(true);
    expect(symmetricDifferenceResult.size).toBe(4);
  });

  it('returns a new instance identity after each mutation', () => {
    const hook = renderHook(() => useSet([1]));

    const afterInit = hook.result.current;
    act(() => hook.result.current.add(2));
    expect(hook.result.current).not.toBe(afterInit);

    const afterAdd = hook.result.current;
    act(() => hook.result.current.delete(2));
    expect(hook.result.current).not.toBe(afterAdd);

    const afterDelete = hook.result.current;
    act(() => hook.result.current.clear());
    expect(hook.result.current).not.toBe(afterDelete);
  });

  it('accumulates multiple synchronous mutations', () => {
    const hook = renderHook(() => useSet<number>());
    act(() => {
      hook.result.current.add(1);
      hook.result.current.add(2);
    });
    expect(hook.result.current.has(1)).toBe(true);
    expect(hook.result.current.has(2)).toBe(true);
  });

  it('applies a retained mutator to the latest instance', () => {
    const hook = renderHook(() => useSet<number>());
    const retainedAdd = hook.result.current.add;
    act(() => hook.result.current.add(1));
    act(() => hook.result.current.add(2));
    act(() => retainedAdd(3));
    expect(hook.result.current.has(1)).toBe(true);
    expect(hook.result.current.has(2)).toBe(true);
    expect(hook.result.current.has(3)).toBe(true);
  });

  it('does not trigger a re-render when the set is not changed', () => {
    let renders = 0;
    const hook = renderHook(() => {
      renders += 1;
      return useSet([1]);
    });

    const initial = hook.result.current;
    act(() => hook.result.current.add(1));
    act(() => hook.result.current.delete(2));
    expect(renders).toBe(1);
    expect(hook.result.current).toBe(initial);

    act(() => hook.result.current.clear());
    const afterClear = hook.result.current;
    act(() => hook.result.current.clear());
    expect(renders).toBe(2);
    expect(hook.result.current).toBe(afterClear);
  });

  it('does not re-run effects that depend on the set when it is not changed', () => {
    const effect = jest.fn();
    const hook = renderHook(() => {
      const set = useSet(['a']);
      useEffect(() => effect(set.size), [set]);
      return set;
    });

    act(() => hook.result.current.add('a'));
    act(() => hook.result.current.delete('b'));
    expect(effect).toHaveBeenCalledTimes(1);

    act(() => hook.result.current.add('b'));
    expect(effect).toHaveBeenCalledTimes(2);
    expect(effect).toHaveBeenLastCalledWith(2);
  });

  it('returns correct values from no-op operations', () => {
    const hook = renderHook(() => useSet([1]));
    let addResult: Set<number> | undefined;
    let deleteResult: boolean | undefined;

    act(() => {
      addResult = hook.result.current.add(1);
      deleteResult = hook.result.current.delete(2);
    });

    expect(addResult?.has(1)).toBe(true);
    expect(deleteResult).toBe(false);
  });
});
