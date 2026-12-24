import { isChildPath } from '../paths';
import type { FormStatus } from '../types';
import { areFormValuesEqual } from './are-form-values-equal';

export function getRebasedDirty(
  values: Record<string, any>,
  snapshot: Record<string, any>,
  dirty: FormStatus,
  manualDirty: Set<string>
): FormStatus {
  const manualKeys = Array.from(manualDirty);
  const result: FormStatus = {};
  for (const key of manualKeys) {
    result[key] = dirty[key];
  }
  const compare = (key: string, value: any, initial: any) => {
    if (manualDirty.has(key) || areFormValuesEqual(value, initial)) {
      return;
    }
    if (
      manualKeys.some((field) => isChildPath(field, key)) &&
      value &&
      initial &&
      typeof value === 'object' &&
      typeof initial === 'object'
    ) {
      for (const child of new Set([...Object.keys(value), ...Object.keys(initial)])) {
        compare(`${key}.${child}`, value[child], initial[child]);
      }
    } else {
      result[key] = true;
    }
  };
  for (const key of new Set([...Object.keys(values), ...Object.keys(snapshot)])) {
    compare(key, values[key], snapshot[key]);
  }
  return result;
}
