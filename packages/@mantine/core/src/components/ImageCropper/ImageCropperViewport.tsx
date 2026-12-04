import { forwardRef, useEffect, useRef, useState } from 'react';
import { useMergedRef, useResizeObserver } from '@mantine/hooks';
import type { ImageCropperPoint } from './compute-crop-area';
import { useImageCropperContext } from './ImageCropper.context';

export interface ImageCropperViewportProps extends React.ComponentPropsWithoutRef<'div'> {}

const KEYBOARD_PAN_STEP = 10;
const KEYBOARD_PAN_STEP_LARGE = 50;

interface CropperPointer {
  id: number;
  type: string;
  x: number;
  y: number;
}

function getPinchCenter(
  a: CropperPointer,
  b: CropperPointer,
  viewport: HTMLElement
): ImageCropperPoint {
  const { left, top, width, height } = viewport.getBoundingClientRect();
  return {
    x: (a.x + b.x) / 2 - left - width / 2,
    y: (a.y + b.y) / 2 - top - height / 2,
  };
}

export const ImageCropperViewport = forwardRef<HTMLDivElement, ImageCropperViewportProps>(
  (
    {
      className,
      style,
      children,
      onPointerDown,
      onPointerMove,
      onPointerUp,
      onPointerCancel,
      onLostPointerCapture,
      onKeyDown,
      ...others
    },
    ref
  ) => {
    const ctx = useImageCropperContext();
    const { controller, disabled, cropShape, withGrid } = ctx;
    const { cropSize, zoomBy, zoomStep } = controller;
    const { setContainerSize, panBy, wheelZoom, pinchZoom } = controller.__internal;

    const [resizeRef, rect] = useResizeObserver<HTMLDivElement>();
    const nodeRef = useRef<HTMLDivElement>(null);
    const [active, setActive] = useState(false);
    const pointers = useRef<CropperPointer[]>([]);
    const pinch = useRef<{ distance: number; zoom: number; anchor: ImageCropperPoint } | null>(
      null
    );

    useEffect(() => {
      if (disabled) {
        pointers.current = [];
        pinch.current = null;
        setActive(false);
      }
    }, [disabled]);

    useEffect(() => {
      if (rect.width && rect.height) {
        setContainerSize({ width: rect.width, height: rect.height });
      }
    }, [rect.width, rect.height, setContainerSize]);

    useEffect(() => {
      const node = nodeRef.current;
      if (!node || disabled) {
        return undefined;
      }

      const handleWheel = (event: WheelEvent) => {
        if (wheelZoom(event.deltaY)) {
          event.preventDefault();
        }
      };

      node.addEventListener('wheel', handleWheel, { passive: false });
      return () => node.removeEventListener('wheel', handleWheel);
    }, [disabled, wheelZoom]);

    const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
      onPointerDown?.(event);
      const [first, second] = pointers.current;
      if (
        disabled ||
        event.button !== 0 ||
        second ||
        (first &&
          (first.type !== 'touch' || event.pointerType !== 'touch' || first.id === event.pointerId))
      ) {
        return;
      }
      const pointer = {
        id: event.pointerId,
        type: event.pointerType,
        x: event.clientX,
        y: event.clientY,
      };
      pointers.current.push(pointer);
      if (first) {
        const center = getPinchCenter(first, pointer, event.currentTarget);
        const zoom = controller.getZoom();
        const crop = controller.getCrop();
        pinch.current = {
          distance: Math.hypot(first.x - pointer.x, first.y - pointer.y),
          zoom,
          anchor: { x: (center.x - crop.x) / zoom, y: (center.y - crop.y) / zoom },
        };
      }
      event.currentTarget.setPointerCapture?.(event.pointerId);
      setActive(true);
    };

    const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
      onPointerMove?.(event);
      const pointer = pointers.current.find(({ id }) => id === event.pointerId);
      if (disabled || !pointer) {
        return;
      }
      const other = pointers.current.find((p) => p !== pointer);
      const dx = event.clientX - pointer.x;
      const dy = event.clientY - pointer.y;
      pointer.x = event.clientX;
      pointer.y = event.clientY;
      if (other && pinch.current) {
        const distance = Math.hypot(pointer.x - other.x, pointer.y - other.y);
        pinch.current.distance ||= distance;
        if (pinch.current.distance && pinch.current.zoom > 0) {
          pinchZoom(pinch.current.zoom * (distance / pinch.current.distance), {
            center: getPinchCenter(pointer, other, event.currentTarget),
            anchor: pinch.current.anchor,
          });
        }
      } else {
        panBy(dx, dy);
      }
    };

    const stopPointer = (event: React.PointerEvent<HTMLDivElement>) => {
      pointers.current = pointers.current.filter(({ id }) => id !== event.pointerId);
      if (pointers.current.length < 2) {
        pinch.current = null;
      }
      if (!pointers.current.length) {
        setActive(false);
      }
    };

    const handlePointerUp = (event: React.PointerEvent<HTMLDivElement>) => {
      onPointerUp?.(event);
      stopPointer(event);
    };

    const handlePointerCancel = (event: React.PointerEvent<HTMLDivElement>) => {
      onPointerCancel?.(event);
      stopPointer(event);
    };

    const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
      onKeyDown?.(event);
      if (disabled || event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey) {
        return;
      }

      const step = event.shiftKey ? KEYBOARD_PAN_STEP_LARGE : KEYBOARD_PAN_STEP;

      switch (event.key) {
        case 'ArrowLeft':
          panBy(-step, 0);
          break;
        case 'ArrowRight':
          panBy(step, 0);
          break;
        case 'ArrowUp':
          panBy(0, -step);
          break;
        case 'ArrowDown':
          panBy(0, step);
          break;
        case '+':
        case '=':
          zoomBy(zoomStep);
          break;
        case '-':
          zoomBy(-zoomStep);
          break;
        default:
          return;
      }

      event.preventDefault();
    };

    const aspectStyle = controller.aspectRatio
      ? { aspectRatio: `${controller.aspectRatio}`, ...style }
      : style;

    return (
      <div
        {...ctx.getStyles('viewport', { className, style: aspectStyle, focusable: true })}
        ref={useMergedRef(ref, resizeRef, nodeRef)}
        role="group"
        aria-label="Image cropper"
        aria-disabled={disabled || undefined}
        tabIndex={disabled ? undefined : 0}
        data-disabled={disabled || undefined}
        data-active={active || undefined}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerCancel}
        onLostPointerCapture={(event) => {
          onLostPointerCapture?.(event);
          stopPointer(event);
        }}
        onKeyDown={handleKeyDown}
        {...others}
      >
        {children}

        <div
          {...ctx.getStyles('overlay', {
            style: cropSize
              ? { width: cropSize.width, height: cropSize.height }
              : { display: 'none' },
          })}
          data-shape={cropShape}
        >
          {withGrid && (
            <div {...ctx.getStyles('grid')} aria-hidden>
              <span {...ctx.getStyles('gridLine')} data-orientation="vertical" data-position="1" />
              <span {...ctx.getStyles('gridLine')} data-orientation="vertical" data-position="2" />
              <span
                {...ctx.getStyles('gridLine')}
                data-orientation="horizontal"
                data-position="1"
              />
              <span
                {...ctx.getStyles('gridLine')}
                data-orientation="horizontal"
                data-position="2"
              />
            </div>
          )}
        </div>
      </div>
    );
  }
);

ImageCropperViewport.displayName = '@mantine/core/ImageCropperViewport';
