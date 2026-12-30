export function shallowEqual(a: any, b: any) {
  if (a === b) {
    return true;
  }

  if (Number.isNaN(a) && Number.isNaN(b)) {
    return true;
  }

  if (!(a instanceof Object) || !(b instanceof Object)) {
    return false;
  }

  try {
    if (a instanceof Date || b instanceof Date) {
      if (
        !(a instanceof Date && b instanceof Date) ||
        !Object.is(Date.prototype.getTime.call(a), Date.prototype.getTime.call(b))
      ) {
        return false;
      }
    } else if (a instanceof Map || b instanceof Map) {
      if (
        !(a instanceof Map && b instanceof Map) ||
        Reflect.get(Map.prototype, 'size', a) !== Reflect.get(Map.prototype, 'size', b)
      ) {
        return false;
      }

      for (const [key, value] of Map.prototype.entries.call(a)) {
        if (!Map.prototype.has.call(b, key) || !Object.is(value, Map.prototype.get.call(b, key))) {
          return false;
        }
      }
    } else if (a instanceof Set || b instanceof Set) {
      if (
        !(a instanceof Set && b instanceof Set) ||
        Reflect.get(Set.prototype, 'size', a) !== Reflect.get(Set.prototype, 'size', b)
      ) {
        return false;
      }

      for (const value of Set.prototype.values.call(a)) {
        if (!Set.prototype.has.call(b, value)) {
          return false;
        }
      }
    }
  } catch {
    return false;
  }

  const keys = Object.keys(a);
  const { length } = keys;

  if (length !== Object.keys(b).length) {
    return false;
  }

  for (let i = 0; i < length; i += 1) {
    const key = keys[i];

    if (!Object.hasOwn(b, key)) {
      return false;
    }

    if (a[key] !== b[key] && !(Number.isNaN(a[key]) && Number.isNaN(b[key]))) {
      return false;
    }
  }

  return true;
}
