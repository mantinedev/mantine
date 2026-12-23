import { useEffect, useEffectEvent, useRef, useState } from 'react';
import { useIsomorphicEffect } from '@mantine/hooks';

export type TooltipTarget = React.RefObject<HTMLElement | null> | HTMLElement | null | string;

interface UseTooltipTargetInput {
  target: TooltipTarget | undefined;
  setReference: (node: HTMLElement | null) => void;
  getReferenceProps: () => Record<string, unknown>;
}

function resolveTarget(target: TooltipTarget | undefined): HTMLElement | null {
  if (!target) {
    return null;
  }

  if (target instanceof HTMLElement) {
    return target;
  }

  if (typeof target === 'string') {
    return document.querySelector<HTMLElement>(target);
  }

  return target.current;
}

export function useTooltipTarget({
  target,
  setReference,
  getReferenceProps,
}: UseTooltipTargetInput) {
  const [targetNode, setTargetNode] = useState<HTMLElement | null>(null);
  const targetNodeRef = useRef<HTMLElement | null>(null);

  useIsomorphicEffect(() => {
    const node = resolveTarget(target);

    if (node === targetNodeRef.current) {
      return;
    }

    targetNodeRef.current = node;
    setTargetNode(node);

    if (target) {
      setReference(node);
    }
  });

  const describedBy = targetNode
    ? (getReferenceProps()['aria-describedby'] as string | undefined)
    : undefined;

  useEffect(() => {
    if (!targetNode || !describedBy) {
      return undefined;
    }

    const previous = targetNode.getAttribute('aria-describedby');
    if (previous?.split(/\s+/).includes(describedBy)) {
      return undefined;
    }

    const next = previous ? `${previous} ${describedBy}` : describedBy;
    targetNode.setAttribute('aria-describedby', next);

    return () => {
      const current = targetNode.getAttribute('aria-describedby');
      const ids = current?.split(/\s+/);
      if (!ids?.includes(describedBy)) {
        return;
      }

      const remaining =
        current === next ? previous : ids.filter((id) => id !== describedBy).join(' ') || null;
      if (remaining === null) {
        targetNode.removeAttribute('aria-describedby');
      } else {
        targetNode.setAttribute('aria-describedby', remaining);
      }
    };
  }, [targetNode, describedBy]);

  const callReferenceHandler = useEffectEvent(
    (name: 'onFocus' | 'onBlur' | 'onClick', event: FocusEvent | MouseEvent) => {
      const handler = getReferenceProps()[name];

      if (typeof handler === 'function') {
        handler({
          nativeEvent: event,
          type: event.type,
          target: event.target,
          currentTarget: targetNode,
          relatedTarget: event.relatedTarget,
          preventDefault: () => event.preventDefault(),
          stopPropagation: () => event.stopPropagation(),
        });
      }
    }
  );

  useEffect(() => {
    if (!targetNode) {
      return undefined;
    }

    const handleFocus = (event: FocusEvent) => callReferenceHandler('onFocus', event);
    const handleBlur = (event: FocusEvent) => callReferenceHandler('onBlur', event);
    const handleClick = (event: MouseEvent) => callReferenceHandler('onClick', event);

    targetNode.addEventListener('focusin', handleFocus);
    targetNode.addEventListener('focusout', handleBlur);
    targetNode.addEventListener('click', handleClick);

    return () => {
      targetNode.removeEventListener('focusin', handleFocus);
      targetNode.removeEventListener('focusout', handleBlur);
      targetNode.removeEventListener('click', handleClick);
    };
  }, [targetNode]);
}
