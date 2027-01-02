import { useCallback, useEffect, useRef, useState } from 'react';
import { useReducedMotion } from '../use-reduced-motion/use-reduced-motion';
import { useWindowEvent } from '../use-window-event/use-window-event';

interface UseScrollIntoViewAnimation {
  /** Target element alignment relatively to parent based on current axis */
  alignment?: 'start' | 'end' | 'center';
}

export interface UseScrollIntoViewOptions {
  /** Callback fired after scroll */
  onScrollFinish?: () => void;

  /** Callback fired when scroll animation is canceled by user interaction */
  onScrollCancel?: () => void;

  /** Duration of scroll in milliseconds */
  duration?: number;

  /** Axis of scroll */
  axis?: 'x' | 'y';

  /** Custom mathematical easing function */
  easing?: (t: number) => number;

  /** Additional distance between nearest edge and element */
  offset?: number;

  /** Indicator if animation may be interrupted by user scrolling */
  cancelable?: boolean;

  /** Prevents content jumping in scrolling lists with multiple targets */
  isList?: boolean;
}

export interface UseScrollIntoViewReturnValue<
  Target extends HTMLElement = any,
  Parent extends HTMLElement | null = null,
> {
  scrollableRef: React.RefObject<Parent | null>;
  targetRef: React.RefObject<Target | null>;
  scrollIntoView: (params?: UseScrollIntoViewAnimation) => void;
  cancel: () => void;
  scrolling: boolean;
}

export function useScrollIntoView<
  Target extends HTMLElement = any,
  Parent extends HTMLElement | null = null,
>({
  duration = 1250,
  axis = 'y',
  onScrollFinish,
  onScrollCancel,
  easing,
  offset = 0,
  cancelable = true,
  isList = false,
}: UseScrollIntoViewOptions = {}): UseScrollIntoViewReturnValue<Target, Parent> {
  const frameID = useRef(0);
  const startTime = useRef(0);
  const shouldStop = useRef(false);
  const [scrolling, setScrolling] = useState(false);

  const scrollableRef = useRef<Parent | null>(null);
  const targetRef = useRef<Target | null>(null);

  const reducedMotion = useReducedMotion();

  const _easing = easing ?? easeInOutQuad;

  const cancel = (): void => {
    if (frameID.current) {
      cancelAnimationFrame(frameID.current);
      frameID.current = 0;
      startTime.current = 0;
      setScrolling(false);
    }
  };

  const scrollIntoView = useCallback(
    ({ alignment = 'start' }: UseScrollIntoViewAnimation = {}) => {
      shouldStop.current = false;

      if (frameID.current) {
        cancel();
      }

      const start = getScrollStart({ parent: scrollableRef.current, axis }) ?? 0;

      const change =
        getRelativePosition({
          parent: scrollableRef.current,
          target: targetRef.current,
          axis,
          alignment,
          offset,
          isList,
        }) - (scrollableRef.current ? 0 : start);

      setScrolling(true);

      function animateScroll() {
        if (startTime.current === 0) {
          startTime.current = performance.now();
        }

        const now = performance.now();
        const elapsed = now - startTime.current;

        // Easing timing progress
        const t = reducedMotion || duration === 0 ? 1 : Math.min(elapsed / duration, 1);

        const distance = start + change * _easing(t);

        setScrollParam({
          parent: scrollableRef.current,
          axis,
          distance,
        });

        if (!shouldStop.current && t < 1) {
          frameID.current = requestAnimationFrame(animateScroll);
        } else {
          if (shouldStop.current) {
            typeof onScrollCancel === 'function' && onScrollCancel();
          } else {
            typeof onScrollFinish === 'function' && onScrollFinish();
          }
          startTime.current = 0;
          frameID.current = 0;
          setScrolling(false);
          cancel();
        }
      }
      animateScroll();
    },
    [axis, duration, _easing, isList, offset, onScrollFinish, onScrollCancel, reducedMotion]
  );

  const handleStop = () => {
    if (cancelable) {
      shouldStop.current = true;
    }
  };

  /**
   * Detection of one of these events stops scroll animation
   * wheel - mouse wheel / touch pad
   * touchmove - any touchable device
   */

  useWindowEvent('wheel', handleStop, {
    passive: true,
  });

  useWindowEvent('touchmove', handleStop, {
    passive: true,
  });

  // Cleanup requestAnimationFrame
  useEffect(() => cancel, []);

  return {
    scrollableRef,
    targetRef,
    scrollIntoView,
    cancel,
    scrolling,
  };
}

// ---------------------------------------------------
// Helpers
// ---------------------------------------------------

function easeInOutQuad(t: number) {
  return t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t;
}

function getHorizontalScale(parent: HTMLElement | null, renderedWidth: number) {
  if (!parent || !renderedWidth) {
    return 1;
  }

  const style = getComputedStyle(parent);
  let width = parseFloat(style.width);
  if (style.boxSizing !== 'border-box') {
    width += parseFloat(style.paddingLeft) + parseFloat(style.paddingRight);
    width += parseFloat(style.borderLeftWidth) + parseFloat(style.borderRightWidth);
  }

  const layoutWidth = parent.offsetWidth + (width - Math.round(width) || 0);
  return layoutWidth > 0 ? renderedWidth / layoutWidth : 1;
}

function getRelativePosition({ axis, target, parent, alignment, offset, isList }: any): number {
  if (!target || (!parent && typeof document === 'undefined')) {
    return 0;
  }
  const isCustomParent = !!parent;
  const parentElement = parent || document.body;
  const parentPosition = parentElement.getBoundingClientRect();
  const targetPosition = target.getBoundingClientRect();

  const getDiff = (property: 'top' | 'left'): number =>
    targetPosition[property] - parentPosition[property];

  if (axis === 'y') {
    const diff = getDiff('top');

    if (alignment === 'start') {
      const distance = diff - offset;
      const shouldScroll = distance <= targetPosition.height * (isList ? 0 : 1) || !isList;

      return shouldScroll ? distance : 0;
    }

    const parentHeight = isCustomParent ? parentPosition.height : window.innerHeight;

    if (alignment === 'end') {
      const distance = diff + offset - parentHeight + targetPosition.height;
      const shouldScroll = distance >= -targetPosition.height * (isList ? 0 : 1) || !isList;

      return shouldScroll ? distance : 0;
    }

    if (alignment === 'center') {
      return diff - parentHeight / 2 + targetPosition.height / 2;
    }

    return 0;
  }

  if (axis === 'x') {
    const diff = getDiff('left');

    if (isList && alignment !== 'center') {
      const isDocument =
        !parent || parent === (document.scrollingElement || document.documentElement);
      const viewport = isDocument ? document.documentElement : parent;
      const start = isCustomParent ? 0 : getScrollStart({ axis, parent });
      const scale = isDocument ? 1 : getHorizontalScale(parent, parentPosition.width);
      const leftGap = (isDocument ? targetPosition.left : diff / scale) - viewport.clientLeft;
      const rightGap = viewport.clientWidth - leftGap - targetPosition.width / scale;
      const gap = alignment === 'start' ? leftGap : rightGap;

      if (leftGap > -1 && rightGap > -1 && gap - offset > -1) {
        return start;
      }

      return start + (alignment === 'start' ? leftGap - offset : offset - rightGap);
    }

    if (alignment === 'start') {
      return diff - offset;
    }

    const parentWidth = isCustomParent ? parentPosition.width : window.innerWidth;

    if (alignment === 'end') {
      return diff + offset - parentWidth + targetPosition.width;
    }

    if (alignment === 'center') {
      return diff - parentWidth / 2 + targetPosition.width / 2;
    }

    return 0;
  }

  return 0;
}

function getScrollStart({ axis, parent }: any) {
  if (!parent && typeof document === 'undefined') {
    return 0;
  }

  const method = axis === 'y' ? 'scrollTop' : 'scrollLeft';

  if (parent) {
    return parent[method];
  }

  const { body, documentElement } = document;

  // While one of it has a value the second is equal 0
  return body[method] + documentElement[method];
}

function setScrollParam({ axis, parent, distance }: any) {
  if (!parent && typeof document === 'undefined') {
    return;
  }

  const method = axis === 'y' ? 'scrollTop' : 'scrollLeft';

  if (parent) {
    parent[method] = distance;
  } else {
    const { body, documentElement } = document;
    body[method] = distance;
    documentElement[method] = distance;
  }
}

export namespace useScrollIntoView {
  export type Options = UseScrollIntoViewOptions;
  export type ReturnValue<
    Target extends HTMLElement,
    Parent extends HTMLElement | null,
  > = UseScrollIntoViewReturnValue<Target, Parent>;
}
