import { useCallback, useEffect, useRef, useState } from 'react';
import { useIsomorphicEffect } from '../use-isomorphic-effect/use-isomorphic-effect';
import { clamp } from '../utils';

export interface UseMovePosition {
  x: number;
  y: number;
}

export function clampUseMovePosition(position: UseMovePosition) {
  return {
    x: clamp(position.x, 0, 1),
    y: clamp(position.y, 0, 1),
  };
}

export interface UseMoveHandlers {
  /** Return `false` to ignore the gesture without preventing the native event */
  shouldStart?: (event: MouseEvent | TouchEvent) => boolean;
  onScrubStart?: () => void;
  onScrubEnd?: () => void;
}

export interface UseMoveReturnValue<T extends HTMLElement = any> {
  ref: React.RefCallback<T | null>;
  active: boolean;
}

export function useMove<T extends HTMLElement = any>(
  onChange: (value: UseMovePosition) => void,
  handlers?: UseMoveHandlers,
  dir: 'ltr' | 'rtl' = 'ltr'
): UseMoveReturnValue<T> {
  const mounted = useRef<boolean>(false);
  const isSliding = useRef(false);
  const frame = useRef(0);
  const pendingChange = useRef<(() => void) | null>(null);
  const pendingEnd = useRef<{
    callback: () => void;
    timeout: ReturnType<typeof setTimeout>;
  } | null>(null);
  const cleanupRef = useRef<(() => void) | null>(null);
  const [active, setActive] = useState(false);
  const optionsRef = useRef({ onChange, handlers, dir });

  useIsomorphicEffect(() => {
    optionsRef.current = { onChange, handlers, dir };
  }, [onChange, handlers, dir]);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      if (isSliding.current) {
        isSliding.current = false;
        setActive(false);
      }
      cleanupRef.current?.();
      cleanupRef.current = null;
      cancelAnimationFrame(frame.current);
      pendingChange.current = null;
    };
  }, []);

  const refCallback: React.RefCallback<T | null> = useCallback((node) => {
    const finishLastGesture = () => {
      const end = pendingEnd.current;
      if (end) {
        pendingEnd.current = null;
        clearTimeout(end.timeout);
        end.callback();
      }
    };

    const flushChange = () => {
      const change = pendingChange.current;
      pendingChange.current = null;
      change?.();
    };

    const onScrub = ({ x, y }: UseMovePosition) => {
      cancelAnimationFrame(frame.current);

      pendingChange.current = () => {
        if (mounted.current && node) {
          node.style.userSelect = 'none';
          const rect = node.getBoundingClientRect();

          if (rect.width && rect.height) {
            const { dir, onChange } = optionsRef.current;
            const _x = clamp((x - rect.left) / rect.width, 0, 1);
            onChange({
              x: dir === 'ltr' ? _x : 1 - _x,
              y: clamp((y - rect.top) / rect.height, 0, 1),
            });
          }
        }
      };
      frame.current = requestAnimationFrame(flushChange);
    };

    const bindEvents = () => {
      document.addEventListener('mousemove', onMouseMove);
      document.addEventListener('mouseup', stopScrubbing, true);
      document.addEventListener('touchmove', onTouchMove, { passive: false });
      document.addEventListener('touchend', stopScrubbing, true);
      document.addEventListener('touchcancel', stopScrubbing, true);
    };

    const unbindEvents = () => {
      document.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('mouseup', stopScrubbing, true);
      document.removeEventListener('touchmove', onTouchMove);
      document.removeEventListener('touchend', stopScrubbing, true);
      document.removeEventListener('touchcancel', stopScrubbing, true);
    };

    const startScrubbing = (event: MouseEvent | TouchEvent) => {
      if (!mounted.current || optionsRef.current.handlers?.shouldStart?.(event) === false) {
        return false;
      }

      if (!isSliding.current) {
        finishLastGesture();
        if (!mounted.current) {
          return false;
        }
        isSliding.current = true;
        optionsRef.current.handlers?.onScrubStart?.();
        if (!mounted.current || !isSliding.current) {
          return false;
        }
        setActive(true);
        cleanupRef.current = unbindEvents;
        bindEvents();
      }
      return true;
    };

    const stopScrubbing = () => {
      if (isSliding.current && mounted.current) {
        const handlers = optionsRef.current.handlers;
        const onScrubEnd = handlers?.onScrubEnd?.bind(handlers);
        isSliding.current = false;
        setActive(false);
        unbindEvents();
        cleanupRef.current = null;
        if (onScrubEnd) {
          pendingEnd.current = { callback: onScrubEnd, timeout: setTimeout(finishLastGesture, 0) };
        }
        cancelAnimationFrame(frame.current);
        flushChange();
      }
    };

    const onMouseDown = (event: MouseEvent) => {
      if (startScrubbing(event)) {
        event.preventDefault();
        onMouseMove(event);
      }
    };

    const onMouseMove = (event: MouseEvent) => onScrub({ x: event.clientX, y: event.clientY });

    const onTouchStart = (event: TouchEvent) => {
      if (startScrubbing(event)) {
        onTouchMove(event);
      }
    };

    const onTouchMove = (event: TouchEvent) => {
      if (event.cancelable) {
        event.preventDefault();
      }

      onScrub({ x: event.changedTouches[0].clientX, y: event.changedTouches[0].clientY });
    };

    node?.addEventListener('mousedown', onMouseDown);
    node?.addEventListener('touchstart', onTouchStart, { passive: false });

    return () => {
      if (node) {
        node.removeEventListener('mousedown', onMouseDown);
        node.removeEventListener('touchstart', onTouchStart);
      }
    };
  }, []);

  return { ref: refCallback, active };
}

export namespace useMove {
  export type Handlers = UseMoveHandlers;
  export type ReturnValue<T extends HTMLElement> = UseMoveReturnValue<T>;
}
