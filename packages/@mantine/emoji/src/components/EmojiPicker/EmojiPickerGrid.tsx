import { useEffect, useRef, useState } from 'react';
import { useVirtualizer } from '@tanstack/react-virtual';
import { ScrollArea, ScrollAreaProps } from '@mantine/core';
import { useIsomorphicEffect } from '@mantine/hooks';
import { FlattenedRowItem } from '../../types';
import { EmojiButton } from './EmojiButton';
import { useEmojiPickerContext } from './EmojiPicker.context';

export type EmojiPickerScrollToItem = (itemIndex: number, align: 'auto' | 'start') => void;

interface EmojiPickerGridProps {
  items: FlattenedRowItem[];
  itemOffsets: number[];
  columns: number;
  skinTone: number;
  activeIndex: number;
  activeItemIndex: number;
  keyboardActive: boolean;
  idPrefix: string;
  gridId: string;
  onActiveDescendantChange: (id: string | undefined) => void;
  emojiSize: number;
  emptyContent: React.ReactNode;
  emptyId?: string;
  describeViewport: boolean;
  onKeyDown: (event: React.KeyboardEvent<HTMLDivElement>) => void;
  onPointerIndex: (index: number) => void;
  onEmojiClick: (index: number) => void;
  scrollToItemRef: React.RefObject<EmojiPickerScrollToItem | null>;
  scrollAreaProps?: ScrollAreaProps;
}

const HEADER_HEIGHT = 32;
const DEFAULT_SCROLL_AREA_HEIGHT = 300;

function getEmojiIndexFromEvent(event: React.SyntheticEvent) {
  const target = (event.target as HTMLElement).closest<HTMLElement>('[data-emoji-index]');
  return target ? Number(target.dataset.emojiIndex) : -1;
}

export function EmojiPickerGrid({
  items,
  itemOffsets,
  columns,
  skinTone,
  activeIndex,
  activeItemIndex,
  keyboardActive,
  idPrefix,
  gridId,
  onActiveDescendantChange,
  emojiSize,
  emptyContent,
  emptyId,
  describeViewport,
  onKeyDown,
  onPointerIndex,
  onEmojiClick,
  scrollToItemRef,
  scrollAreaProps,
}: EmojiPickerGridProps) {
  const ctx = useEmojiPickerContext();
  const viewportRef = useRef<HTMLDivElement>(null);
  const lastPointerRef = useRef<{ x: number; y: number } | null>(null);
  const [showEntryTarget, setShowEntryTarget] = useState(false);

  const virtualizer = useVirtualizer({
    count: items.length,
    getScrollElement: () => viewportRef.current,
    estimateSize: (index) => (items[index].type === 'header' ? HEADER_HEIGHT : emojiSize),
    overscan: 10,
  });

  useEffect(() => {
    virtualizer.measure();
  }, [emojiSize, virtualizer]);

  useEffect(() => {
    scrollToItemRef.current = (itemIndex, align) => {
      virtualizer.scrollToIndex(itemIndex, { align });
    };
  }, [virtualizer, scrollToItemRef]);

  const virtualItems = virtualizer.getVirtualItems();
  const hasEmojis = items.length > 0;
  const activeDescendant =
    (keyboardActive || showEntryTarget) &&
    activeIndex !== -1 &&
    virtualItems.some((item) => item.index === activeItemIndex)
      ? `${idPrefix}-${activeIndex}`
      : undefined;
  const searchActiveDescendant = keyboardActive ? activeDescendant : undefined;

  useIsomorphicEffect(() => {
    onActiveDescendantChange(searchActiveDescendant);
  }, [searchActiveDescendant, onActiveDescendantChange]);

  const handleMouseMove = (event: React.MouseEvent<HTMLDivElement>) => {
    const last = lastPointerRef.current;
    if (last && last.x === event.clientX && last.y === event.clientY) {
      return;
    }
    lastPointerRef.current = { x: event.clientX, y: event.clientY };
    const index = getEmojiIndexFromEvent(event);
    if (index !== -1) {
      setShowEntryTarget(false);
      onPointerIndex(index);
    }
  };

  const handleMouseDown = (event: React.MouseEvent<HTMLDivElement>) => {
    if (getEmojiIndexFromEvent(event) !== -1) {
      event.preventDefault();
    }
  };

  const handleClick = (event: React.MouseEvent<HTMLDivElement>) => {
    const index = getEmojiIndexFromEvent(event);
    if (index !== -1) {
      setShowEntryTarget(false);
      onEmojiClick(index);
    }
  };

  let attributes = scrollAreaProps?.attributes;
  let viewportProps = scrollAreaProps?.viewportProps;
  const descriptionText =
    (attributes?.viewport?.['aria-description'] ?? viewportProps?.['aria-description']) ||
    (attributes?.viewport?.title ?? viewportProps?.title);

  if (describeViewport && emptyId && !descriptionText) {
    const ids = [
      viewportProps?.['aria-describedby'],
      attributes?.viewport?.['aria-describedby'],
      emptyId,
    ]
      .join(' ')
      .split(/\s+/)
      .filter(Boolean);
    const description = { 'aria-describedby': Array.from(new Set(ids)).join(' ') };
    if (attributes?.viewport) {
      attributes = { ...attributes, viewport: { ...attributes.viewport, ...description } };
    } else {
      viewportProps = { ...viewportProps, ...description };
    }
  }

  return (
    <ScrollArea
      scrollbars="y"
      {...scrollAreaProps}
      attributes={attributes}
      {...ctx.getStyles('content', {
        style: { height: DEFAULT_SCROLL_AREA_HEIGHT, ...scrollAreaProps?.style },
      })}
      renderRoot={({ children, ...props }) => (
        <div {...props}>
          {children}
          <div
            aria-live="polite"
            aria-atomic="true"
            style={hasEmojis ? { display: 'flex' } : undefined}
            {...(!hasEmojis && ctx.getStyles('empty'))}
            {...(emptyId && { id: emptyId })}
          >
            {!hasEmojis && emptyContent}
          </div>
        </div>
      )}
      viewportRef={viewportRef}
      viewportProps={{
        ...viewportProps,
        onFocus: (event) => {
          setShowEntryTarget(event.target === event.currentTarget);
          viewportProps?.onFocus?.(event);
        },
        onBlur: (event) => {
          setShowEntryTarget(false);
          viewportProps?.onBlur?.(event);
        },
        ...(hasEmojis
          ? {
              id: gridId,
              role: 'grid',
              tabIndex: 0,
              'aria-label': ctx.labels.emojis,
              'aria-colcount': columns,
              'aria-rowcount': items.length,
              'aria-activedescendant': activeDescendant,
              onKeyDown,
              onMouseMove: handleMouseMove,
              onMouseDown: handleMouseDown,
              onClick: handleClick,
            }
          : { tabIndex: -1 }),
      }}
    >
      {hasEmojis && (
        <div style={{ height: virtualizer.getTotalSize(), width: '100%', position: 'relative' }}>
          {virtualItems.map((virtualItem) => {
            const item = items[virtualItem.index];
            const positionStyle: React.CSSProperties = {
              position: 'absolute',
              top: 0,
              left: 0,
              width: '100%',
              height: virtualItem.size,
              transform: `translateY(${virtualItem.start}px)`,
            };

            if (item.type === 'header') {
              return (
                <div
                  key={`header-${item.categoryId}`}
                  role="row"
                  aria-rowindex={virtualItem.index + 1}
                  {...ctx.getStyles('categoryLabel', { style: positionStyle })}
                  data-category={item.categoryId}
                >
                  <span role="gridcell" aria-colspan={columns}>
                    {item.label}
                  </span>
                </div>
              );
            }

            const emojiOffset = itemOffsets[virtualItem.index];

            return (
              <div
                key={`row-${virtualItem.index}`}
                role="row"
                aria-rowindex={virtualItem.index + 1}
                {...ctx.getStyles('grid', { style: positionStyle })}
              >
                {item.emojis.map((emoji, colIndex) => {
                  const emojiIndex = emojiOffset + colIndex;
                  return (
                    <EmojiButton
                      key={emoji.id}
                      emoji={emoji}
                      skinTone={skinTone}
                      emojiIndex={emojiIndex}
                      focused={keyboardActive && emojiIndex === activeIndex}
                      id={`${idPrefix}-${emojiIndex}`}
                    />
                  );
                })}
              </div>
            );
          })}
        </div>
      )}
    </ScrollArea>
  );
}
