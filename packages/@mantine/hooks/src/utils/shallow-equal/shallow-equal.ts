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

  // Contents of dates, maps and sets are not own keys and must be compared separately,
  // own keys of these objects are compared below
  if (a instanceof Date || b instanceof Date) {
    if (!(a instanceof Date && b instanceof Date && Object.is(a.getTime(), b.getTime()))) {
      return false;
    }
  }

  if (a instanceof Map || b instanceof Map) {
    if (!(a instanceof Map && b instanceof Map && a.size === b.size)) {
      return false;
    }

    for (const [key, value] of a) {
      if (!b.has(key) || !Object.is(value, b.get(key))) {
        return false;
      }
    }
  }

  if (a instanceof Set || b instanceof Set) {
    if (!(a instanceof Set && b instanceof Set && a.size === b.size)) {
      return false;
    }

    for (const value of a) {
      if (!b.has(value)) {
        return false;
      }
    }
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
