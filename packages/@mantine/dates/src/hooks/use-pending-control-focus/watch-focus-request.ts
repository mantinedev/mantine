const cancelEvents = ['focusin', 'keydown', 'pointerdown'];

export function watchFocusRequest(origin: HTMLElement, onCancel: () => void) {
  const root = origin.getRootNode() as Document | ShadowRoot;
  const doc = origin.ownerDocument;
  const roots = root === doc ? [doc] : [root, doc];

  const cancel = () => {
    for (const scope of roots) {
      for (const type of cancelEvents) {
        scope.removeEventListener(type, cancel, true);
      }
    }
    onCancel();
  };

  for (const scope of roots) {
    for (const type of cancelEvents) {
      scope.addEventListener(type, cancel, true);
    }
  }

  return cancel;
}
