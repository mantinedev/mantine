import React, { useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';

interface ResizeObserverDimensions {
  width: number;
  height: number;
  contentWidth: number;
  contentHeight: number;
}
export function useDimensions<T extends HTMLElement | null>(
  elementRef: React.RefObject<T>
): ResizeObserverDimensions | null {
  const resizeObserverRef = useRef<ResizeObserver | null>(null);
  const [dimensions, setDimensions] = useState<ResizeObserverDimensions | null>(null);

  useEffect(() => {
    if (!elementRef.current) {
      return;
    }

    let previousContentWidth: number | null = null;

    resizeObserverRef.current = new ResizeObserver((entries) => {
      if (entries[0]) {
        const entry = entries[0];
        const contentWidth = entry.contentRect.width;

        if (contentWidth === previousContentWidth) {
          return;
        }
        previousContentWidth = contentWidth;

        const nextDimensions = {
          width: entry.borderBoxSize[0]?.inlineSize ?? entry.target.clientWidth,
          height: entry.borderBoxSize[0]?.blockSize ?? entry.target.clientHeight,
          contentWidth,
          contentHeight: entry.contentRect.height,
        };

        flushSync(() => setDimensions(nextDimensions));
      }
    });

    resizeObserverRef.current.observe(elementRef.current);

    return () => {
      if (resizeObserverRef.current) {
        resizeObserverRef.current.disconnect();
        resizeObserverRef.current = null;
      }
    };
  }, [elementRef.current]);

  return dimensions;
}
