import { useState } from 'react';
import { useIsomorphicEffect } from '@mantine/hooks';

export function useInputLabel(
  ref: React.RefObject<HTMLInputElement | HTMLSelectElement | null>,
  label: string | undefined,
  inputProps: (React.AriaAttributes & { id?: string }) | undefined,
  fallback: string,
  wrapperLabelId: string | undefined
) {
  const [hasNativeLabel, setHasNativeLabel] = useState(false);
  const explicitLabel = label ?? inputProps?.['aria-label'];
  const labelledBy = inputProps?.['aria-labelledby'];

  useIsomorphicEffect(() => {
    const input = ref.current;
    if (!input || explicitLabel !== undefined || labelledBy) {
      return undefined;
    }

    const syncLabel = () => {
      const labels = input.labels;
      setHasNativeLabel(!!labels && Array.from(labels).some((item) => item.id !== wrapperLabelId));
    };

    syncLabel();
    if (!inputProps?.id || typeof MutationObserver === 'undefined') {
      return undefined;
    }

    const observer = new MutationObserver((records) => {
      if (
        records.some((record) =>
          record.type === 'attributes'
            ? record.target.nodeName === 'LABEL'
            : [...record.addedNodes, ...record.removedNodes].some(
                (node) =>
                  node.nodeName === 'LABEL' ||
                  (node.nodeType === 1 && (node as Element).querySelector('label'))
              )
        )
      ) {
        syncLabel();
      }
    });
    observer.observe(input.getRootNode(), {
      childList: true,
      subtree: true,
      attributeFilter: ['for', 'id'],
    });
    return () => observer.disconnect();
  });

  return explicitLabel ?? (hasNativeLabel || labelledBy ? undefined : fallback);
}
