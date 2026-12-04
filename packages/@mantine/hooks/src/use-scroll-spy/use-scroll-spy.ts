import React, { useEffect, useEffectEvent, useRef, useState } from 'react';
import { randomId } from '../utils';

function resolveHeadingNode(heading: HTMLElement, selector: string, index: number): HTMLElement {
  if (heading.isConnected) {
    return heading;
  }

  const nodeById = heading.id ? document.getElementById(heading.id) : null;

  if (nodeById) {
    return nodeById;
  }

  return document.querySelectorAll<HTMLElement>(selector)[index] || heading;
}

function getHeadingsData(
  headings: HTMLElement[],
  getDepth: (element: HTMLElement) => number,
  getValue: (element: HTMLElement) => string,
  selector: string
): UseScrollSpyHeadingData[] {
  const result: UseScrollSpyHeadingData[] = [];

  for (let i = 0; i < headings.length; i += 1) {
    const heading = headings[i];
    result.push({
      depth: getDepth(heading),
      value: getValue(heading),
      id: heading.id || randomId(),
      getNode: () => resolveHeadingNode(heading, selector, i),
    });
  }

  return result;
}

function getActiveElement(rects: DOMRect[], offset: number = 0) {
  if (rects.length === 0) {
    return -1;
  }

  const closest = rects.reduce(
    (acc, item, index) => {
      if (Math.abs(acc.position - offset) < Math.abs(item.y - offset)) {
        return acc;
      }

      return {
        index,
        position: item.y,
      };
    },
    { index: 0, position: rects[0].y }
  );

  return closest.index;
}

function getDefaultDepth(element: HTMLElement) {
  return Number(element.tagName[1]);
}

function getDefaultValue(element: HTMLElement) {
  return element.textContent || '';
}

function resolveScrollHost(
  scrollHost: HTMLElement | React.RefObject<HTMLElement | null> | undefined
): HTMLElement | Window {
  if (!scrollHost) {
    return window;
  }

  if ('current' in scrollHost) {
    return scrollHost.current || window;
  }

  return scrollHost;
}

function isScrolledToBottom(host: HTMLElement | Window) {
  const isWindow = host === window;
  const scrollTop = isWindow ? window.scrollY : (host as HTMLElement).scrollTop;
  const clientHeight = isWindow ? window.innerHeight : (host as HTMLElement).clientHeight;
  const scrollHeight = isWindow
    ? document.documentElement.scrollHeight
    : (host as HTMLElement).scrollHeight;

  return (
    scrollTop > 0 && scrollHeight > clientHeight && scrollTop + clientHeight >= scrollHeight - 1
  );
}

function getActiveIndex(
  headings: UseScrollSpyHeadingData[],
  offset: number,
  host: HTMLElement | Window
) {
  if (headings.length > 0 && isScrolledToBottom(host)) {
    return headings.length - 1;
  }

  return getActiveElement(
    headings.map((d) => d.getNode().getBoundingClientRect()),
    offset
  );
}

export interface UseScrollSpyHeadingData {
  /** Heading depth, 1-6 */
  depth: number;

  /** Heading text content value */
  value: string;

  /** Heading id */
  id: string;

  /** Function to get heading node */
  getNode: () => HTMLElement;
}

export interface UseScrollSpyOptions {
  /** Selector to get headings, `'h1, h2, h3, h4, h5, h6'` by default */
  selector?: string;

  /** A function to retrieve depth of heading, by default depth is calculated based on tag name */
  getDepth?: (element: HTMLElement) => number;

  /** A function to retrieve heading value, by default `element.textContent` is used */
  getValue?: (element: HTMLElement) => string;

  /** Host element or a ref to it to attach scroll event listener, if not provided, `window` is used */
  scrollHost?: HTMLElement | React.RefObject<HTMLElement | null>;

  /** Offset from the top of the viewport to use when determining the active heading, `0` by default */
  offset?: number;
}

export interface UseScrollSpyReturnValue {
  /** Index of the active heading in the `data` array */
  active: number;

  /** Headings data. If not initialize, data is represented by an empty array. */
  data: UseScrollSpyHeadingData[];

  /** True if headings value have been retrieved from the DOM. */
  initialized: boolean;

  /** Function to update headings values after the parent component has mounted. */
  reinitialize: () => void;
}

export function useScrollSpy({
  selector = 'h1, h2, h3, h4, h5, h6',
  getDepth = getDefaultDepth,
  getValue = getDefaultValue,
  offset = 0,
  scrollHost,
}: UseScrollSpyOptions = {}): UseScrollSpyReturnValue {
  const [active, setActive] = useState(-1);
  const [initialized, setInitialized] = useState(false);
  const [data, setData] = useState<UseScrollSpyHeadingData[]>([]);
  const headingsRef = useRef<UseScrollSpyHeadingData[]>([]);

  const handleScroll = useEffectEvent(() => {
    setActive(getActiveIndex(headingsRef.current, offset, resolveScrollHost(scrollHost)));
  });

  const initialize = () => {
    const headings = getHeadingsData(
      Array.from(document.querySelectorAll(selector)),
      getDepth,
      getValue,
      selector
    );
    headingsRef.current = headings;
    setInitialized(true);
    setData(headings);
    setActive(getActiveIndex(headings, offset, resolveScrollHost(scrollHost)));
  };

  useEffect(() => {
    initialize();
    const _scrollHost = resolveScrollHost(scrollHost);
    _scrollHost.addEventListener('scroll', handleScroll);
    return () => _scrollHost.removeEventListener('scroll', handleScroll);
  }, [scrollHost, selector, offset]);

  return {
    reinitialize: initialize,
    active,
    initialized,
    data,
  };
}

export namespace useScrollSpy {
  export type Options = UseScrollSpyOptions;
  export type ReturnValue = UseScrollSpyReturnValue;
}
