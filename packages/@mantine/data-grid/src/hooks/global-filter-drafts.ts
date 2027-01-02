const drafts = new WeakMap<object, Set<() => void>>();

export function registerGlobalFilterDraft(store: object, cancel: () => void) {
  const pending = drafts.get(store) ?? new Set<() => void>();
  drafts.set(store, pending);
  pending.add(cancel);
  return () => {
    pending.delete(cancel);
  };
}

export function cancelGlobalFilterDrafts(store: object) {
  drafts.get(store)?.forEach((cancel) => cancel());
}
