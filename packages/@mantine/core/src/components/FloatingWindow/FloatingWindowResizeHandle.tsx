import { useEffect, useRef } from 'react';
import { useLatestRef, useMergedRef } from '@mantine/hooks';
import { Box, BoxProps, ElementProps, factory, Factory, useProps } from '../../core';
import { clampDimension } from './clamp-dimension';
import { useFloatingWindowContext } from './FloatingWindow.context';

export interface FloatingWindowResizeHandleProps extends BoxProps, ElementProps<'div', 'role'> {}

export type FloatingWindowResizeHandleFactory = Factory<{
  props: FloatingWindowResizeHandleProps;
  ref: HTMLDivElement;
}>;

const defaultProps = {} satisfies Partial<FloatingWindowResizeHandleProps>;

const KEYBOARD_STEP = 10;

function clampToViewport(value: number, viewportMax: number | undefined) {
  return viewportMax == null ? value : Math.min(value, viewportMax);
}

function isBounded(min: number | undefined, max: number | undefined) {
  return min != null && max != null && min >= 0 && min <= max && Number.isFinite(max);
}

function allowsSizeDescription(props: FloatingWindowResizeHandleProps) {
  return (
    (!('role' in props) || props.role === 'separator') &&
    !('aria-description' in props) &&
    !('aria-describedby' in props) &&
    !('title' in props) &&
    !('aria-valuetext' in props) &&
    !('aria-valuemin' in props) &&
    !('aria-valuemax' in props) &&
    !('aria-valuenow' in props)
  );
}

function getSizeDescription(box: DOMRect | undefined, current: number) {
  if (!box || !Number.isFinite(box.width) || !Number.isFinite(box.height)) {
    return null;
  }

  const width = Math.round(box.width);
  const height = Math.round(box.height);
  return width === current && width > 0 && height > 0 ? `${width} × ${height} px` : null;
}

function setRangeAttribute(
  handle: HTMLElement,
  name: 'aria-valuemin' | 'aria-valuenow' | 'aria-valuemax',
  value: number | null | undefined
) {
  if (value == null || !Number.isFinite(value)) {
    handle.removeAttribute(name);
  } else if (handle.getAttribute(name) !== String(value)) {
    handle.setAttribute(name, String(value));
  }
}

function getViewportLimits(
  rect: DOMRect,
  constrainToViewport: boolean | undefined,
  constrainOffset: number | undefined
) {
  if (!constrainToViewport) {
    return { maxWidth: undefined, maxHeight: undefined };
  }
  const offset = constrainOffset ?? 0;
  const root = document.documentElement;
  return {
    maxWidth: (root.clientWidth || window.innerWidth) - rect.left - offset,
    maxHeight: (root.clientHeight || window.innerHeight) - rect.top - offset,
  };
}

export const FloatingWindowResizeHandle = factory<FloatingWindowResizeHandleFactory>((_props) => {
  const props = useProps('FloatingWindowResizeHandle', defaultProps, _props);
  const { children, ref, style, ...others } = props;
  const ctx = useFloatingWindowContext();
  const handleRef = useRef<HTMLDivElement>(null);
  const ctxRef = useLatestRef(ctx);
  const resizedWidthRef = useRef<number | null>(null);
  const sizeDescriptionRef = useRef<string | null>(null);
  const valueTextRef = useRef<string | null>(null);

  const hasWidth =
    ctx.dimensions?.initialWidth != null ||
    ctx.dimensions?.minWidth != null ||
    ctx.dimensions?.maxWidth != null;
  const hasHeight =
    ctx.dimensions?.initialHeight != null ||
    ctx.dimensions?.minHeight != null ||
    ctx.dimensions?.maxHeight != null;
  const singleAxis = hasWidth !== hasHeight;
  const min = hasWidth ? ctx.dimensions?.minWidth : ctx.dimensions?.minHeight;
  const max = hasWidth ? ctx.dimensions?.maxWidth : ctx.dimensions?.maxHeight;
  const valueMin = others['aria-valuemin'];
  const valueMax = others['aria-valuemax'];
  const valueNow = others['aria-valuenow'];
  const describeValue =
    singleAxis &&
    isBounded(min, max) &&
    others['aria-disabled'] !== true &&
    others['aria-disabled'] !== 'true' &&
    allowsSizeDescription(others) &&
    allowsSizeDescription(_props);
  const describeSize =
    isBounded(ctx.dimensions?.minWidth, ctx.dimensions?.maxWidth) &&
    isBounded(ctx.dimensions?.minHeight, ctx.dimensions?.maxHeight) &&
    allowsSizeDescription(others);

  const syncRange = useLatestRef((rect?: DOMRect) => {
    const handle = handleRef.current;
    if (!handle) {
      return;
    }

    let minimum = min;
    let maximum = max;
    let current = resizedWidthRef.current;

    if (singleAxis) {
      const box = rect ?? ctx.rootRef.current?.getBoundingClientRect();
      if (!box) {
        return;
      }

      const limits = getViewportLimits(box, ctx.constrainToViewport, ctx.constrainOffset);
      const cap = hasWidth ? limits.maxWidth : limits.maxHeight;
      const limit = max == null ? cap : clampToViewport(max, cap);
      current = hasWidth ? box.width : box.height;
      minimum = min == null ? undefined : Math.min(min, current);
      maximum = limit == null ? undefined : Math.max(current, limit);
    } else if (current == null && ctx.dimensions?.initialWidth != null) {
      current = Math.round(clampDimension(ctx.dimensions.initialWidth, minimum, maximum));
    }

    setRangeAttribute(handle, 'aria-valuemin', valueMin ?? minimum);
    setRangeAttribute(handle, 'aria-valuemax', valueMax ?? maximum);
    setRangeAttribute(handle, 'aria-valuenow', valueNow ?? current);

    const valueText =
      describeValue && current != null && Number.isFinite(current) && current >= 0
        ? `${current} px`
        : null;
    if (valueText !== valueTextRef.current) {
      if (valueText) {
        handle.setAttribute('aria-valuetext', valueText);
      } else if (others['aria-valuetext'] == null) {
        handle.removeAttribute('aria-valuetext');
      }
      valueTextRef.current = valueText;
    }

    const description =
      describeSize && current != null && clampDimension(current, min, max) === current
        ? getSizeDescription(rect ?? ctx.rootRef.current?.getBoundingClientRect(), current)
        : null;
    if (description !== sizeDescriptionRef.current) {
      if (description) {
        handle.setAttribute('aria-description', description);
      } else if (others['aria-description'] == null) {
        handle.removeAttribute('aria-description');
      }
      sizeDescriptionRef.current = description;
    }
  });

  useEffect(() => {
    const handle = handleRef.current;
    if (!handle) {
      return;
    }

    const controller = new AbortController();
    const { signal } = controller;
    let isResizing = false;
    let startX = 0;
    let startY = 0;
    let startWidth = 0;
    let startHeight = 0;

    const applySize = (width: number | null, height: number | null) => {
      if (width === null && height === null) {
        return;
      }

      const { dimensions, constrainToViewport, constrainOffset, onSizeChange } = ctxRef.current;
      const root = ctxRef.current.rootRef.current;
      if (!root) {
        return;
      }

      const rect = root.getBoundingClientRect();
      const viewportLimits = getViewportLimits(rect, constrainToViewport, constrainOffset);

      if (width !== null) {
        const nextWidth = clampToViewport(
          clampDimension(width, dimensions?.minWidth, dimensions?.maxWidth),
          viewportLimits.maxWidth
        );
        root.style.width = `${nextWidth}px`;
      }

      if (height !== null) {
        const nextHeight = clampToViewport(
          clampDimension(height, dimensions?.minHeight, dimensions?.maxHeight),
          viewportLimits.maxHeight
        );
        root.style.height = `${nextHeight}px`;
      }

      const resizedRect = root.getBoundingClientRect();

      if (width !== null) {
        resizedWidthRef.current = Math.round(resizedRect.width);
      }

      syncRange.current(resizedRect);
      onSizeChange?.({ width: resizedRect.width, height: resizedRect.height });
    };

    const onStart = (e: MouseEvent | TouchEvent) => {
      if ('button' in e && e.button !== 0) {
        return;
      }

      e.stopPropagation();
      e.preventDefault();

      if (!hasWidth && !hasHeight) {
        return;
      }

      const root = ctxRef.current.rootRef.current;
      if (!root) {
        return;
      }

      const point = 'touches' in e ? e.touches[0] : e;
      startX = point.clientX;
      startY = point.clientY;
      const rect = root.getBoundingClientRect();
      startWidth = rect.width;
      startHeight = rect.height;
      isResizing = true;

      document.body.style.userSelect = 'none';
      document.body.style.webkitUserSelect = 'none';

      ctxRef.current.onResizeStart?.();

      document.addEventListener('mousemove', onMove, { signal });
      document.addEventListener('mouseup', onEnd, { signal });
      document.addEventListener('touchmove', onMove, { signal, passive: false });
      document.addEventListener('touchend', onEnd, { signal });
      document.addEventListener('touchcancel', onEnd, { signal });
    };

    const onMove = (e: MouseEvent | TouchEvent) => {
      if (!isResizing) {
        return;
      }

      e.preventDefault();
      const point = 'touches' in e ? e.touches[0] : e;
      const deltaX = point.clientX - startX;
      const deltaY = point.clientY - startY;
      applySize(hasWidth ? startWidth + deltaX : null, hasHeight ? startHeight + deltaY : null);
    };

    const onEnd = () => {
      if (!isResizing) {
        return;
      }

      isResizing = false;
      document.body.style.userSelect = '';
      document.body.style.webkitUserSelect = '';
      ctxRef.current.onResizeEnd?.();
    };

    const onKeyDown = (e: KeyboardEvent) => {
      const { dimensions } = ctxRef.current;
      const root = ctxRef.current.rootRef.current;
      if (!root) {
        return;
      }

      const rect = root.getBoundingClientRect();
      let newWidth: number | null = null;
      let newHeight: number | null = null;

      if (e.key === 'ArrowRight' && hasWidth) {
        newWidth = rect.width + KEYBOARD_STEP;
      } else if (e.key === 'ArrowLeft' && hasWidth) {
        newWidth = rect.width - KEYBOARD_STEP;
      } else if (e.key === 'ArrowDown' && hasHeight) {
        newHeight = rect.height + KEYBOARD_STEP;
      } else if (e.key === 'ArrowUp' && hasHeight) {
        newHeight = rect.height - KEYBOARD_STEP;
      } else if (e.key === 'Home') {
        if (hasWidth) {
          newWidth = dimensions?.minWidth ?? rect.width;
        }
        if (hasHeight) {
          newHeight = dimensions?.minHeight ?? rect.height;
        }
      } else if (e.key === 'End') {
        if (hasWidth) {
          newWidth = dimensions?.maxWidth ?? rect.width;
        }
        if (hasHeight) {
          newHeight = dimensions?.maxHeight ?? rect.height;
        }
      }

      if (newWidth !== null || newHeight !== null) {
        e.preventDefault();
        applySize(newWidth, newHeight);
      }
    };

    handle.addEventListener('mousedown', onStart, { signal });
    handle.addEventListener('touchstart', onStart, { signal, passive: false });
    handle.addEventListener('keydown', onKeyDown, { signal });

    return () => {
      onEnd();
      controller.abort();
    };
  }, [hasWidth, hasHeight]);

  useEffect(() => {
    if (!hasWidth) {
      resizedWidthRef.current = null;
    }
    syncRange.current();
  }, [
    hasWidth,
    hasHeight,
    min,
    max,
    ctx.dimensions?.initialWidth,
    ctx.dimensions?.initialHeight,
    ctx.constrainOffset,
    ctx.constrainToViewport,
    valueMin,
    valueMax,
    valueNow,
    describeValue,
    describeSize,
  ]);

  useEffect(() => {
    const root = ctx.rootRef.current;
    const handle = handleRef.current;
    if ((!singleAxis && !describeSize) || !root || !handle) {
      return;
    }

    const measure = () => syncRange.current();
    const resizeObserver = new ResizeObserver(measure);
    resizeObserver.observe(root, { box: 'border-box' });
    handle.addEventListener('focus', measure);

    const positionObserver =
      singleAxis && ctx.constrainToViewport ? new MutationObserver(measure) : null;
    if (positionObserver) {
      positionObserver.observe(root, { attributeFilter: ['style'] });
      window.addEventListener('resize', measure);
    }

    return () => {
      resizeObserver.disconnect();
      positionObserver?.disconnect();
      handle.removeEventListener('focus', measure);
      window.removeEventListener('resize', measure);
    };
  }, [singleAxis, describeSize, ctx.rootRef, ctx.constrainToViewport]);

  return (
    <Box
      ref={useMergedRef(ref, handleRef)}
      role="separator"
      aria-label="Resize window"
      aria-disabled={!hasWidth && !hasHeight ? true : undefined}
      aria-orientation={singleAxis ? (hasWidth ? 'vertical' : 'horizontal') : undefined}
      aria-valuemin={min}
      aria-valuemax={max}
      tabIndex={0}
      {...others}
      style={[{ touchAction: 'none' }, style]}
    >
      {children}
    </Box>
  );
});

FloatingWindowResizeHandle.displayName = '@mantine/core/FloatingWindowResizeHandle';
