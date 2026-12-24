import { klona } from 'klona/full';
import { getSplittedPath } from './get-splitted-path';

function isObject(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object';
}

export function setPath<T>(path: unknown, value: unknown, values: T): T {
  const splittedPath = getSplittedPath(path);

  if (splittedPath.length === 0) {
    return values;
  }

  const cloned = klona(values);
  let current: unknown = cloned;

  for (let i = 0; i < splittedPath.length - 1; i += 1) {
    const key = splittedPath[i];
    if (!isObject(current) || !Object.hasOwn(current, key)) {
      return cloned;
    }

    current = current[key];
  }

  if (isObject(current)) {
    current[splittedPath[splittedPath.length - 1]] = value;
  }

  return cloned;
}
