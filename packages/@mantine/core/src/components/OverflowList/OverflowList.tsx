// Originally based on https://github.com/Eliav2/react-responsive-overflow-list (MIT License)
// Contains the modified version adapted for Mantine
import { cloneElement, useMemo, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { Fragment } from 'react/jsx-runtime';
import { useIsomorphicEffect, useMergedRef, useWindowEvent } from '@mantine/hooks';
import {
  Box,
  BoxProps,
  createVarsResolver,
  ElementProps,
  Factory,
  genericFactory,
  getSpacing,
  MantineSpacing,
  StylesApiProps,
  useProps,
  useStyles,
} from '../../core';
import { getRowPositionsData } from './get-row-position-data';
import classes from './OverflowList.module.css';

export type OverflowListStylesNames = 'root';
export type OverflowListCssVariables = {
  root: '--ol-gap';
};

export interface OverflowListProps<T = any>
  extends BoxProps, StylesApiProps<OverflowListFactory>, ElementProps<'div', 'children'> {
  /** Array of items to display */
  data: T[];

  /** Function to render item */
  renderItem: (item: T, index: number) => React.ReactNode;

  /** Function to render hidden items */
  renderOverflow: (items: T[]) => React.ReactNode;

  /** Number of rows to display @default 1 */
  maxRows?: number;

  /** Maximum number of visible items @default Infinity */
  maxVisibleItems?: number;

  /** Key of `theme.spacing` or any valid CSS value for `gap`, numbers are converted to rem @default 'xs' */
  gap?: MantineSpacing;

  /** Direction from which items are collapsed when they overflow, `'end'` collapses last items, `'start'` collapses first items @default 'end' */
  collapseFrom?: 'start' | 'end';

  /** A function to resolve a unique key for each item. Used to detect when the contents of `data`
   * change (for example when items are reordered while the length stays the same) so the
   * visible/overflow split can be recomputed. Required to detect reordering when `data` contains
   * objects; for primitive items (strings, numbers) the item value is used by default. */
  getItemKey?: (item: T, index: number) => React.Key;
}

export type OverflowListFactory = Factory<{
  props: OverflowListProps<any>;
  ref: HTMLDivElement;
  stylesNames: OverflowListStylesNames;
  vars: OverflowListCssVariables;
  signature: <T = any>(props: OverflowListProps<T>) => React.JSX.Element;
}>;

const defaultProps = {
  maxRows: 1,
  maxVisibleItems: Infinity,
} satisfies Partial<OverflowListProps<any>>;

const varsResolver = createVarsResolver<OverflowListFactory>((_, { gap }) => ({
  root: {
    '--ol-gap': getSpacing(gap),
  },
}));

function getDataSignature<T>(
  data: T[],
  getItemKey: ((item: T, index: number) => React.Key) | undefined
): string {
  return data
    .map((item, index) => {
      if (getItemKey) {
        return getItemKey(item, index);
      }
      return item !== null && (typeof item === 'object' || typeof item === 'function')
        ? index
        : String(item);
    })
    .join('\u0000');
}

function getContainerSize(element: HTMLElement) {
  const { width, height } = element.getBoundingClientRect();
  const style = getComputedStyle(element);
  const padding = (parseFloat(style.paddingLeft) || 0) + (parseFloat(style.paddingRight) || 0);
  const bordersAndScrollbar = element.offsetWidth - element.clientWidth;

  return { width: width - bordersAndScrollbar - padding, height, gap: style.columnGap };
}

export const OverflowList = genericFactory<OverflowListFactory>((_props) => {
  const props = useProps('OverflowList', defaultProps, _props);
  const {
    classNames,
    className,
    style,
    styles,
    unstyled,
    vars,
    attributes,
    data,
    renderOverflow,
    renderItem,
    maxRows,
    maxVisibleItems,
    collapseFrom,
    getItemKey,
    ref,
    ...others
  } = props;

  const getStyles = useStyles<OverflowListFactory>({
    name: 'OverflowList',
    classes,
    props,
    className,
    style,
    classNames,
    styles,
    unstyled,
    attributes,
    vars,
    varsResolver,
  });

  const [visibleCount, setVisibleCount] = useState(data.length);
  const [subtractCount, setSubtractCount] = useState(0);
  const [phase, setPhase] = useState<'normal' | 'measuring' | 'measuring-overflow-indicator'>(
    'measuring'
  );

  const containerRef = useRef<HTMLElement>(null);
  const rootRef = useMergedRef(containerRef, ref);
  const resizing = useRef(false);
  const settledGap = useRef<string | null>(null);
  const finalVisibleCount = visibleCount - subtractCount;
  const showOverflow = data.length > finalVisibleCount;
  const isCollapseStart = collapseFrom === 'start';
  const overflowItems = isCollapseStart
    ? data.slice(0, data.length - finalVisibleCount)
    : data.slice(finalVisibleCount);
  const overflowElement = showOverflow ? renderOverflow?.(overflowItems) : null;

  const _overflowRef = useRef<HTMLElement>(null);
  const overflowRef = useMergedRef(_overflowRef, (overflowElement as any)?.ref);
  const dataKey = useMemo(() => getDataSignature(data, getItemKey), [data, getItemKey]);

  const measure = () => {
    setPhase('measuring');
    setSubtractCount(0);
  };

  useIsomorphicEffect(() => {
    measure();
    setVisibleCount(data.length);
  }, [dataKey, maxRows, maxVisibleItems, collapseFrom]);

  useIsomorphicEffect(() => {
    if (phase === 'measuring') {
      countVisibleItems();
      setPhase('measuring-overflow-indicator');
    }
  }, [phase]);

  useIsomorphicEffect(() => {
    if (phase === 'measuring-overflow-indicator') {
      const updateWasNeeded = updateOverflowIndicator();
      if (!updateWasNeeded) {
        setPhase('normal');
      }
    }
  }, [phase, subtractCount]);

  useIsomorphicEffect(() => {
    const root = containerRef.current;
    if (phase !== 'normal' || !root || typeof ResizeObserver === 'undefined') {
      return;
    }

    const settled = getContainerSize(root);
    settledGap.current = settled.gap;
    const itemWidths = new Map(
      Array.from(root.children, (item) => [item, item.getBoundingClientRect().width])
    );
    const observer = new ResizeObserver((entries) => {
      const current = getContainerSize(root);
      const itemsChanged = entries.some(
        ({ target }) =>
          target !== root && target.getBoundingClientRect().width !== itemWidths.get(target)
      );
      if (
        !itemsChanged &&
        current.width === settled.width &&
        current.height === settled.height &&
        current.gap === settled.gap
      ) {
        return;
      }

      resizing.current = true;
      try {
        flushSync(measure);
      } finally {
        resizing.current = false;
      }
    });

    const observe = () => {
      observer.observe(root);
      itemWidths.forEach((_, item) => observer.observe(item, { box: 'border-box' }));
    };
    let frame: number | undefined;
    if (resizing.current) {
      frame = requestAnimationFrame(observe);
    } else {
      observe();
    }

    return () => {
      if (frame !== undefined) {
        cancelAnimationFrame(frame);
      }
      observer.disconnect();
    };
  }, [phase]);

  const checkGap = () => {
    const root = containerRef.current;
    if (
      phase === 'normal' &&
      root &&
      settledGap.current !== null &&
      getComputedStyle(root).columnGap !== settledGap.current
    ) {
      measure();
    }
  };

  useIsomorphicEffect(checkGap);
  useWindowEvent('resize', checkGap);

  const fitsInRows = (
    itemWidths: number[],
    containerWidth: number,
    columnGap: number,
    startIndex = 0
  ) => {
    let rows = 1;
    let rowWidth = 0;

    for (let i = startIndex; i < itemWidths.length; i += 1) {
      const width = itemWidths[i];
      const needed = rowWidth > 0 ? width + columnGap : width;

      if (rowWidth + needed > containerWidth && rowWidth > 0) {
        rows++;
        if (rows > maxRows!) {
          return false;
        }
        rowWidth = width;
      } else {
        rowWidth += needed;
      }
    }

    return true;
  };

  const countVisibleItems = () => {
    const rowData = getRowPositionsData(containerRef, _overflowRef);
    if (!rowData) {
      return;
    }

    const container = containerRef.current;
    if (!container) {
      return;
    }

    if (isCollapseStart) {
      const containerWidth = container.getBoundingClientRect().width;
      const columnGap = parseFloat(getComputedStyle(container).columnGap) || 0;
      const children = rowData.children;
      const widths = children.map((child) => child.getBoundingClientRect().width);

      let count = 0;
      for (let i = widths.length - 1; i >= 0; i--) {
        if (!fitsInRows(widths, containerWidth, columnGap, i)) {
          break;
        }
        count = widths.length - i;
      }

      count = Math.min(count, maxVisibleItems!);
      setVisibleCount(count);
      return;
    }

    if (data.length === 1) {
      const itemRef = rowData.itemsSizesMap[rowData.rowPositions[0]].elements.values().next().value;
      const containerWidth = container.getBoundingClientRect().width;
      const itemWidth = itemRef?.getBoundingClientRect().width ?? 0;

      if (itemWidth > containerWidth) {
        setVisibleCount(0);
      } else {
        setVisibleCount(1);
      }

      return;
    }

    const visibleRowPositions = rowData.rowPositions.slice(0, maxRows);

    let fittingCount = visibleRowPositions.reduce((acc, position) => {
      return acc + rowData.itemsSizesMap[position].elements.size;
    }, 0);

    fittingCount = Math.min(fittingCount, maxVisibleItems);
    setVisibleCount(fittingCount);
  };

  const updateOverflowIndicator = () => {
    if (!_overflowRef.current) {
      return false;
    }
    const rowData = getRowPositionsData(containerRef, _overflowRef);
    if (!rowData) {
      return false;
    }

    const { rowPositions, itemsSizesMap } = rowData;

    if (isCollapseStart) {
      const container = containerRef.current;
      if (!container) {
        return false;
      }
      const containerWidth = container.getBoundingClientRect().width;
      const columnGap = parseFloat(getComputedStyle(container).columnGap) || 0;
      const overflowWidth = _overflowRef.current.getBoundingClientRect().width;
      const children = rowData.children;
      const itemWidths = [
        overflowWidth,
        ...children.map((child) => child.getBoundingClientRect().width),
      ];

      if (!fitsInRows(itemWidths, containerWidth, columnGap)) {
        setSubtractCount((c) => c + 1);
        return true;
      }

      return false;
    }

    const overflowRect = _overflowRef.current.getBoundingClientRect();
    const overflowMiddleY = overflowRect.top + overflowRect.height / 2;
    const lastRowTop = rowPositions[rowPositions.length - 1];
    const lastRow = itemsSizesMap[lastRowTop];

    if (overflowMiddleY > lastRow.bottom) {
      setSubtractCount((c) => c + 1);
      return true;
    }

    return false;
  };

  const clonedOverflowElement = overflowElement
    ? cloneElement(overflowElement as React.ReactElement<any>, { ref: overflowRef })
    : null;

  let finalItems = data;
  if (maxVisibleItems) {
    finalItems = isCollapseStart
      ? finalItems.slice(-maxVisibleItems!)
      : finalItems.slice(0, maxVisibleItems);
  }

  const indexOffset = isCollapseStart ? data.length - finalItems.length : 0;

  return (
    <Box
      ref={rootRef}
      {...getStyles('root')}
      data-single-row={(maxRows === 1 && phase === 'normal') || undefined}
      {...others}
    >
      {isCollapseStart && clonedOverflowElement}

      {finalItems.map((item, index) => {
        const isVisible =
          phase === 'measuring' ||
          (isCollapseStart
            ? index >= finalItems.length - finalVisibleCount
            : index < finalVisibleCount);
        if (!isVisible) {
          return null;
        }
        const dataIndex = indexOffset + index;
        const itemComponent = renderItem(item, dataIndex);

        return <Fragment key={dataIndex}>{itemComponent}</Fragment>;
      })}

      {!isCollapseStart && clonedOverflowElement}
    </Box>
  );
});

OverflowList.displayName = '@mantine/core/OverflowList';
OverflowList.classes = classes;
OverflowList.varsResolver = varsResolver;

export namespace OverflowList {
  export type Props = OverflowListProps;
  export type Factory = OverflowListFactory;
  export type StylesNames = OverflowListStylesNames;
  export type CssVariables = OverflowListCssVariables;
}
