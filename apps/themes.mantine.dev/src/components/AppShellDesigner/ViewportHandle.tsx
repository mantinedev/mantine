import { useRef } from 'react';
import classes from './Designer.module.css';

export const minViewport = 320;
export const maxViewport = 1600;

export function ViewportHandle({
  width,
  scale,
  onChange,
  controls,
}: {
  width: number;
  scale: number;
  onChange: (width: number) => void;
  controls: string;
}) {
  const drag = useRef<{ x: number; width: number } | null>(null);
  const resize = (next: number) =>
    onChange(Math.min(maxViewport, Math.max(minViewport, Math.round(next))));
  return (
    <div
      role="separator"
      tabIndex={0}
      aria-label="Resize preview width"
      aria-orientation="vertical"
      aria-controls={controls}
      aria-valuemin={minViewport}
      aria-valuemax={maxViewport}
      aria-valuenow={width}
      aria-valuetext={`${width} pixels`}
      className={classes.resizeHandle}
      title="Drag to resize · Use arrow keys for 1px steps"
      onPointerDown={(e) => {
        if (e.button !== 0 || !e.isPrimary || !scale) {
          return;
        }
        drag.current = { x: e.clientX, width };
        e.currentTarget.setPointerCapture(e.pointerId);
      }}
      onPointerMove={(e) => {
        if (drag.current && e.currentTarget.hasPointerCapture(e.pointerId)) {
          resize(drag.current.width + (e.clientX - drag.current.x) / scale);
        }
      }}
      onLostPointerCapture={() => {
        drag.current = null;
      }}
      onKeyDown={(e) => {
        const step = e.shiftKey ? 10 : 1;
        const values: Record<string, number> = {
          ArrowLeft: width - step,
          ArrowRight: width + step,
          Home: minViewport,
          End: maxViewport,
        };
        if (Object.hasOwn(values, e.key)) {
          e.preventDefault();
          resize(values[e.key]);
        }
      }}
    />
  );
}
