import { isChildPath } from '../paths';
import type { ReorderPayload } from '../types';

export type MapListIndex = (index: number) => number | null;

export function getListPathMapper(path: string, mapIndex: MapListIndex) {
  return (key: string) => {
    if (!isChildPath(key, path)) {
      return key;
    }

    const remainder = key.slice(path.length + 1);
    const [segment] = remainder.split('.', 1);
    const index = Number(segment);
    if (!Number.isInteger(index) || index < 0 || String(index) !== segment) {
      return key;
    }

    const next = mapIndex(index);
    return next === null ? null : `${path}.${next}${remainder.slice(segment.length)}`;
  };
}

export function remapListState<T>(
  state: Record<string, T>,
  mapPath: (path: string) => string | null
) {
  const result: Record<string, T> = {};
  for (const [key, value] of Object.entries(state)) {
    const next = mapPath(key);
    if (next !== null) {
      result[next] = value;
    }
  }
  return result;
}

export function shiftListIndices(index: number | undefined, change: 1 | -1): MapListIndex {
  return (current) => {
    if (index === undefined || current < index) {
      return current;
    }
    return current === index && change === -1 ? null : current + change;
  };
}

export function reorderListIndices({ from, to }: ReorderPayload): MapListIndex {
  return (index) => {
    if (index < Math.min(from, to) || index > Math.max(from, to)) {
      return index;
    }
    return index === from ? to : index + (from < to ? -1 : 1);
  };
}
