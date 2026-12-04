import { useRef } from 'react';

/**
 * Table state slices whose effect on body rows is covered by the per-row comparison of memoized
 * rows (selected, expanded, pinned and editing flags, cell selection membership, or a different
 * set of rows) or that no body row reads (`columnResizing`). Every other slice, including slices
 * added by future features, re-renders all rows when it changes.
 */
const ROW_LEVEL_STATE = new Set([
  'rowSelection',
  'expanded',
  'rowPinning',
  'pagination',
  'sorting',
  'globalFilter',
  'columnFilters',
  'editing',
  'cellSelection',
  'columnResizing',
]);

export function getRowWideState(state: object) {
  return Object.entries(state)
    .filter(([key]) => !ROW_LEVEL_STATE.has(key))
    .map(([, value]) => value);
}

function isSameList(a: unknown[], b: unknown[]) {
  return a.length === b.length && a.every((value, index) => Object.is(value, b[index]));
}

/** Returns a number that changes whenever one of `values` changes identity */
export function useRowsRenderKey(values: unknown[]) {
  const ref = useRef({ values, key: 0 });
  if (!isSameList(ref.current.values, values)) {
    ref.current = { values, key: ref.current.key + 1 };
  }
  return ref.current.key;
}
