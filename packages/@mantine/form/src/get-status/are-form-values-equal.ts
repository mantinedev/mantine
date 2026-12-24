import isEqual from 'fast-deep-equal';

export function areFormValuesEqual(a: unknown, b: unknown): boolean {
  if (a === b) {
    return true;
  }

  if (!a || !b || typeof a !== 'object' || typeof b !== 'object') {
    return isEqual(a, b);
  }

  if (a.constructor !== b.constructor || (typeof Blob !== 'undefined' && a instanceof Blob)) {
    return false;
  }

  if (Array.isArray(a) && Array.isArray(b)) {
    if (a.length !== b.length) {
      return false;
    }
    for (let i = 0; i < a.length; i += 1) {
      if (!areFormValuesEqual(a[i], b[i])) {
        return false;
      }
    }
    return true;
  }

  if (a.valueOf !== Object.prototype.valueOf || a.toString !== Object.prototype.toString) {
    return isEqual(a, b);
  }

  const keys = Object.keys(a);
  return (
    keys.length === Object.keys(b).length &&
    keys.every(
      (key) =>
        Object.hasOwn(b, key) &&
        areFormValuesEqual((a as Record<string, unknown>)[key], (b as Record<string, unknown>)[key])
    )
  );
}
