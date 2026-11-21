import { useEffect, useEffectEvent, useRef } from 'react';

type EventType = MouseEvent | TouchEvent | FocusEvent;

const DEFAULT_EVENTS = ['mousedown', 'touchstart'];

function getActiveElement() {
  let active = document.activeElement;
  while (active?.shadowRoot?.activeElement) {
    active = active.shadowRoot.activeElement;
  }
  return active;
}

function getComposedPath(node: Node) {
  const path: Node[] = [];
  let current: Node | null = node;
  while (current) {
    path.push(current);
    current =
      (current as Element).assignedSlot ??
      (current instanceof ShadowRoot ? current.host : current.parentNode);
  }
  return path;
}

export function useClickOutside<T extends HTMLElement = any>(
  callback: (event: EventType) => void,
  events?: string[] | null,
  nodes?: (HTMLElement | null)[] | (() => (HTMLElement | null)[]),
  enabled: boolean = true,
  capture: boolean = false
) {
  const ref = useRef<T>(null);
  const eventsList = events || DEFAULT_EVENTS;

  const isOutside = (path: EventTarget[]) => {
    const current = typeof nodes === 'function' ? nodes() : nodes;
    return Array.isArray(current)
      ? current.every((node) => !!node && !path.includes(node))
      : !!ref.current && !path.includes(ref.current);
  };

  const listener = useEffectEvent((event: Event) => {
    if (!document.body) {
      return;
    }

    const { target } = event ?? {};
    const shouldIgnore =
      !document.body.contains(target as Node) && (target as Element)?.tagName !== 'HTML';

    if (!shouldIgnore && isOutside(event.composedPath())) {
      callback(event as EventType);
    }
  });

  const blurListener = useEffectEvent((event: FocusEvent) => {
    const active = getActiveElement();
    if (active instanceof HTMLIFrameElement && isOutside(getComposedPath(active))) {
      callback(event);
    }
  });

  const eventsKey = eventsList.join(',');

  useEffect(() => {
    if (!enabled) {
      return undefined;
    }

    let blurTimeout = -1;
    const handleBlur = (event: FocusEvent) => {
      window.clearTimeout(blurTimeout);
      blurTimeout = window.setTimeout(() => blurListener(event), 0);
    };

    const events = eventsKey ? eventsKey.split(',') : [];
    events.forEach((fn) => document.addEventListener(fn, listener, capture));
    window.addEventListener('blur', handleBlur);

    return () => {
      events.forEach((fn) => document.removeEventListener(fn, listener, capture));
      window.removeEventListener('blur', handleBlur);
      window.clearTimeout(blurTimeout);
    };
  }, [eventsKey, enabled, capture]);

  return ref;
}
