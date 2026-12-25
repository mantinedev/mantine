// Required to disable for webkit-user-select, although deprecated, it is still required for Safari support
import { RefCallback, useCallback, useEffect, useRef, useState } from 'react';
import { useIsomorphicEffect } from '../use-isomorphic-effect/use-isomorphic-effect';

let activeDrags = 0;
let restoreSelection: () => void;

function lockSelection(signal: AbortSignal) {
  if (activeDrags === 0) {
    const { style } = document.body;
    const { userSelect, webkitUserSelect } = style;
    const priority = style.getPropertyPriority('user-select');
    restoreSelection = () => {
      style.webkitUserSelect = webkitUserSelect;
      style.setProperty('user-select', userSelect, priority);
    };
    style.userSelect = 'none';
    style.webkitUserSelect = 'none';
  }

  activeDrags += 1;
  signal.addEventListener('abort', () => {
    activeDrags -= 1;
    if (activeDrags === 0) {
      restoreSelection();
    }
  });
}

interface FloatingWindowPositionConfig {
  top?: number;
  left?: number;
  right?: number;
  bottom?: number;
}

interface FloatingWindowPosition {
  /** Element offset from the left side of the viewport */
  x: number;

  /** Element offset from the top side of the viewport */
  y: number;
}

export interface UseFloatingWindowOptions {
  /** If `false`, the element can not be dragged. */
  enabled?: boolean;

  /** If `true`, the element can only move within the current viewport boundaries. */
  constrainToViewport?: boolean;

  /** The offset from the viewport edges when constraining the element. Requires `constrainToViewport: true`. */
  constrainOffset?: number;

  /** Selector of an element that should be used to drag floating window. If not specified, the entire root element is used as a drag target. */
  dragHandleSelector?: string;

  /** Selector of an element within `dragHandleSelector` that should be excluded from the drag event. */
  excludeDragHandleSelector?: string;

  /** If set, restricts movement to the specified axis */
  axis?: 'x' | 'y';

  /** Initial position. If not set, calculated from element styles. */
  initialPosition?: FloatingWindowPositionConfig;

  /** Called when the element position changes */
  onPositionChange?: (pos: FloatingWindowPosition) => void;

  /** Called when the drag starts */
  onDragStart?: () => void;

  /** Called when the drag stops */
  onDragEnd?: () => void;
}

export type SetFloatingWindowPosition = (position: FloatingWindowPositionConfig) => void;

export interface UseFloatingWindowReturnValue<T extends HTMLElement> {
  /** Ref to the element that should be draggable */
  ref: RefCallback<T | null>;

  /** Function to set the position of the element */
  setPosition: SetFloatingWindowPosition;

  /** `true` if the element is currently being dragged */
  isDragging: boolean;
}

export function useFloatingWindow<T extends HTMLElement>(
  options: UseFloatingWindowOptions = {}
): UseFloatingWindowReturnValue<T> {
  const [element, setElement] = useState<T | null>(null);
  const ref = useRef<T>(null);
  const pos = useRef({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const optionsRef = useRef(options);
  const initializedElement = useRef<T>(null);
  const enabled = options.enabled !== false;

  const assignRef = useCallback((node: T | null) => {
    ref.current = node;
    setElement(node);
  }, []);

  useIsomorphicEffect(() => {
    optionsRef.current = options;
    const node = ref.current;
    if (node && node !== initializedElement.current) {
      pos.current = calculateInitialPosition(node, options);
      node.style.left = `${pos.current.x}px`;
      node.style.top = `${pos.current.y}px`;
      node.style.right = 'unset';
      node.style.bottom = 'unset';
    }
    initializedElement.current = node;
  });

  useEffect(() => {
    if (!element || !enabled) {
      return;
    }

    let drag: AbortController | undefined;
    let offset: FloatingWindowPosition;

    const onStart = (e: MouseEvent | TouchEvent) => {
      const point = 'touches' in e ? e.touches[0] : e;
      if (drag || !point || ('button' in e && e.button !== 0)) {
        return;
      }

      if (!getHandle(element, e.target, optionsRef.current)) {
        return;
      }

      drag = new AbortController();
      const { signal } = drag;
      setIsDragging(true);
      lockSelection(signal);

      const rect = element.getBoundingClientRect();
      offset = {
        x: point.clientX - rect.left,
        y: point.clientY - rect.top,
      };

      document.addEventListener('mousemove', onMove, { signal });
      document.addEventListener('mouseup', onEnd, { signal });
      document.addEventListener('touchmove', onMove, { signal, passive: false });
      document.addEventListener('touchend', onEnd, { signal });
      document.addEventListener('touchcancel', onEnd, { signal });
      optionsRef.current.onDragStart?.();
    };

    const onMove = (e: MouseEvent | TouchEvent) => {
      const point = 'touches' in e ? e.touches[0] : e;
      if (!point) {
        return;
      }

      if (e.cancelable) {
        e.preventDefault();
      }

      const { axis } = optionsRef.current;
      const { x, y } = getConstrainedPosition(
        element,
        {
          x: axis === 'y' ? pos.current.x : point.clientX - offset.x,
          y: axis === 'x' ? pos.current.y : point.clientY - offset.y,
        },
        optionsRef.current
      );
      pos.current = { x, y };
      element.style.left = `${x}px`;
      element.style.top = `${y}px`;
      optionsRef.current.onPositionChange?.({ x, y });
    };

    const onEnd = () => {
      if (drag) {
        drag.abort();
        drag = undefined;
        setIsDragging(false);
        optionsRef.current.onDragEnd?.();
      }
    };

    element.addEventListener('mousedown', onStart);
    element.addEventListener('touchstart', onStart, { passive: false });

    return () => {
      element.removeEventListener('mousedown', onStart);
      element.removeEventListener('touchstart', onStart);
      onEnd();
    };
  }, [element, enabled]);

  useEffect(() => {
    if (!element) {
      return;
    }

    const update = () => {
      pos.current = getConstrainedPosition(element, pos.current, optionsRef.current);
      element.style.left = `${pos.current.x}px`;
      element.style.top = `${pos.current.y}px`;
    };

    update();
    const observer = new ResizeObserver(update);
    observer.observe(element);

    return () => {
      observer.disconnect();
    };
  }, [element, options.constrainToViewport, options.constrainOffset]);

  const setPosition = useCallback((position: FloatingWindowPositionConfig) => {
    const el = ref.current;
    if (!el) {
      return;
    }

    const { constrainOffset, constrainToViewport, onPositionChange } = optionsRef.current;
    const rect = el.getBoundingClientRect();

    let x: number | undefined;
    let y: number | undefined;

    if (position.left != null) {
      x = position.left;
    } else if (position.right != null) {
      x = window.innerWidth - rect.width - position.right;
    }

    if (position.top != null) {
      y = position.top;
    } else if (position.bottom != null) {
      y = window.innerHeight - rect.height - position.bottom;
    }

    x = x ?? pos.current.x;
    y = y ?? pos.current.y;

    if (constrainToViewport) {
      const clamped = clampToViewport(x, y, el, constrainOffset);
      x = clamped.x;
      y = clamped.y;
    }

    pos.current = { x, y };
    el.style.left = `${x}px`;
    el.style.top = `${y}px`;
    onPositionChange?.({ x, y });
  }, []);

  return {
    ref: assignRef,
    setPosition,
    isDragging,
  };
}

// -------------------------------------------------------
// Helper functions
// -------------------------------------------------------

function px(v: string) {
  return v.endsWith('px') ? parseFloat(v) : 0;
}

function calculateInitialPosition(
  el: HTMLElement,
  options: UseFloatingWindowOptions
): { x: number; y: number } {
  const rect = el.getBoundingClientRect();
  const offset = options.constrainOffset ?? 0;
  const winW = window.innerWidth;
  const winH = window.innerHeight;
  const style = window.getComputedStyle(el);
  const top = options.initialPosition?.top;
  const left = options.initialPosition?.left;
  const right = options.initialPosition?.right;
  const bottom = options.initialPosition?.bottom;

  let x = offset;
  let y = offset;

  if (left != null) {
    x = left;
  } else if (right != null) {
    x = winW - rect.width - right;
  } else {
    x = px(style.left) || winW - rect.width - px(style.right) || offset;
  }

  if (top != null) {
    y = top;
  } else if (bottom != null) {
    y = winH - rect.height - bottom;
  } else {
    y = px(style.top) || winH - rect.height - px(style.bottom) || offset;
  }

  return options.constrainToViewport
    ? clampToViewport(x, y, el, options.constrainOffset)
    : { x, y };
}

function getConstrainedPosition(
  el: HTMLElement,
  pos: FloatingWindowPosition,
  options: UseFloatingWindowOptions
) {
  if (!options.constrainToViewport || !el) {
    return pos;
  }

  const rect = el.getBoundingClientRect();
  const offset = options.constrainOffset ?? 0;
  const maxX = window.innerWidth - rect.width - offset;
  const maxY = window.innerHeight - rect.height - offset;

  return {
    x: Math.min(Math.max(offset, pos.x), maxX),
    y: Math.min(Math.max(offset, pos.y), maxY),
  };
}

function matchesExcludeSelector(target: Node, excludeSelector?: string): boolean {
  if (!excludeSelector) {
    return false;
  }
  if (!(target instanceof Element)) {
    return false;
  }

  return Boolean(target.closest(excludeSelector));
}

function getHandle(
  el: HTMLElement,
  target: EventTarget | null,
  options: UseFloatingWindowOptions
): boolean {
  if (!(target instanceof Node)) {
    return false;
  }

  // If no drag handle selector, allow dragging from entire element
  if (!options.dragHandleSelector) {
    return !matchesExcludeSelector(target, options.excludeDragHandleSelector);
  }

  const handles = Array.from(el.querySelectorAll(options.dragHandleSelector));
  return handles.some(
    (handle) =>
      handle.contains(target) && !matchesExcludeSelector(target, options.excludeDragHandleSelector)
  );
}

function clampToViewport(
  x: number,
  y: number,
  el: HTMLElement,
  offset: number = 0
): { x: number; y: number } {
  const rect = el.getBoundingClientRect();
  const maxX = window.innerWidth - rect.width - offset;
  const maxY = window.innerHeight - rect.height - offset;

  return {
    x: Math.min(Math.max(offset, x), maxX),
    y: Math.min(Math.max(offset, y), maxY),
  };
}

export namespace useFloatingWindow {
  export type Options = UseFloatingWindowOptions;
  export type Position = FloatingWindowPosition;
  export type SetPosition = SetFloatingWindowPosition;
  export type ReturnValue<T extends HTMLElement> = UseFloatingWindowReturnValue<T>;
}
