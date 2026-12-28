import { forwardRef, useEffect, useId, useRef, useState } from 'react';
import { useMergedRef, useResizeObserver } from '@mantine/hooks';
import type { ImageCropperArea, ImageCropperPoint } from './compute-crop-area';
import { CropCorner, getCornerDirection } from './crop-window';
import { useImageCropperContext } from './ImageCropper.context';

export interface ImageCropperViewportProps extends React.ComponentPropsWithoutRef<'div'> {}

const KEYBOARD_PAN_STEP = 10;
const KEYBOARD_PAN_STEP_LARGE = 50;
const corners: CropCorner[] = ['top-left', 'top-right', 'bottom-left', 'bottom-right'];

function allowsCropDescription(props: ImageCropperViewportProps) {
  return (
    (!('role' in props) || props.role === 'group') &&
    !('aria-describedby' in props) &&
    !('aria-description' in props) &&
    !('title' in props)
  );
}

function getCropDescription(pixels: ImageCropperArea | undefined, zoom: number) {
  if (!pixels) {
    return null;
  }

  const { x, y, width, height, rotation } = pixels;
  if (
    ![x, y, width, height, zoom, rotation].every(Number.isFinite) ||
    x < 0 ||
    y < 0 ||
    width <= 0 ||
    height <= 0 ||
    zoom <= 0
  ) {
    return null;
  }

  return `x ${x} px, y ${y} px, ${width} × ${height} px, ${zoom}×, ${rotation}°`;
}

interface CropperPointer {
  id: number;
  type: string;
  movesFrame: boolean;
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
    const { resizable, cropSize, zoomBy, zoomStep } = controller;
    const { cropCenter, resizeCrop, moveCrop, setContainerSize, panBy, wheelZoom, pinchZoom } =
      controller.__internal;

    const descriptionId = useId();
    const [resizeRef, rect] = useResizeObserver<HTMLDivElement>();
    const nodeRef = useRef<HTMLDivElement>(null);
    const overlayRef = useRef<HTMLDivElement>(null);
    const [active, setActive] = useState(false);
    const pointers = useRef<CropperPointer[]>([]);
    const resize = useRef<{
      pointer: CropperPointer;
      corner: CropCorner;
      width: number;
      aspect: number;
    } | null>(null);
    const pinch = useRef<{ distance: number; zoom: number; anchor: ImageCropperPoint } | null>(
      null
    );

    useEffect(() => {
      pointers.current = [];
      pinch.current = null;
      resize.current = null;
      setActive(false);
    }, [disabled, resizable, ctx.src]);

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
        resize.current ||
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
        movesFrame:
          resizable && event.target instanceof Node && !!overlayRef.current?.contains(event.target),
        x: event.clientX,
        y: event.clientY,
      };
      const target = event.target;
      const corner =
        target instanceof HTMLElement && corners.find((item) => item === target.dataset.corner);
      if (corner && pointer.movesFrame && cropSize && !first) {
        resize.current = {
          pointer,
          corner,
          width: cropSize.width,
          aspect: cropSize.width / cropSize.height,
        };
        event.currentTarget.focus({ preventScroll: true });
        event.currentTarget.setPointerCapture?.(event.pointerId);
        return;
      }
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
      const drag = resize.current;
      if (!disabled && drag && drag.pointer.id === event.pointerId) {
        const direction = getCornerDirection(drag.corner);
        const dx = (event.clientX - drag.pointer.x) * direction.x;
        const dy = (event.clientY - drag.pointer.y) * direction.y;
        const deltaWidth = (dx + dy / drag.aspect) / (1 + 1 / drag.aspect ** 2);
        resizeCrop(drag.corner, drag.width + deltaWidth);
        return;
      }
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
      } else if (pointer.movesFrame) {
        moveCrop(dx, dy);
      } else {
        panBy(dx, dy);
      }
    };

    const stopPointer = (event: React.PointerEvent<HTMLDivElement>) => {
      if (resize.current?.pointer.id === event.pointerId) {
        resize.current = null;
      }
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
      const move = resizable ? moveCrop : panBy;

      switch (event.key) {
        case '[':
        case '{':
        case ']':
        case '}':
          if (!resizable || !cropSize) {
            return;
          }
          resizeCrop('bottom-right', cropSize.width + ('[{'.includes(event.key) ? -step : step));
          break;
        case 'ArrowLeft':
          move(-step, 0);
          break;
        case 'ArrowRight':
          move(step, 0);
          break;
        case 'ArrowUp':
          move(0, -step);
          break;
        case 'ArrowDown':
          move(0, step);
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
    const viewportStyles = ctx.getStyles('viewport', {
      className,
      style: aspectStyle,
      focusable: true,
    });
    const description =
      allowsCropDescription(viewportStyles) && allowsCropDescription(others)
        ? getCropDescription(controller.__internal.cropPixels, controller.zoom)
        : null;

    return (
      <div
        aria-describedby={description ? descriptionId : undefined}
        {...viewportStyles}
        ref={useMergedRef(ref, resizeRef, nodeRef)}
        role="group"
        aria-label="Image cropper"
        aria-keyshortcuts={resizable && !disabled ? '[ ]' : undefined}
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
          ref={overlayRef}
          {...ctx.getStyles('overlay', {
            style: cropSize
              ? {
                  width: cropSize.width,
                  height: cropSize.height,
                  ...(resizable && {
                    left: `calc(50% + ${cropCenter.x}px)`,
                    top: `calc(50% + ${cropCenter.y}px)`,
                  }),
                }
              : { display: 'none' },
          })}
          data-shape={cropShape}
          data-resizable={(resizable && !disabled) || undefined}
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
          {resizable &&
            !disabled &&
            corners.map((corner) => (
              <span
                key={corner}
                {...ctx.getStyles('resizeHandle')}
                data-corner={corner}
                aria-hidden
              />
            ))}
        </div>
        {description && (
          <span id={descriptionId} hidden>
            {description}
          </span>
        )}
      </div>
    );
  }
);

ImageCropperViewport.displayName = '@mantine/core/ImageCropperViewport';
