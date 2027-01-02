import { getPath } from './get-path';
import { setPath } from './set-path';

export function replacePath<T>(path: unknown, item: unknown, index: number, values: T) {
  const currentValue = getPath(path, values);

  if (!Array.isArray(currentValue)) {
    return values;
  }

  if (
    !Number.isInteger(index) ||
    index < 0 ||
    currentValue.length <= index ||
    Object.is(currentValue[index], item)
  ) {
    return values;
  }

  const cloned = [...currentValue];
  cloned[index] = item;

  return setPath(path, cloned, values);
}
