import { useMergedRef } from '@mantine/hooks';
import { Box, BoxProps, ElementProps } from '../../../core';
import { useScrollAreaContext } from '../ScrollArea.context';
import { composeEventHandlers } from '../utils';

export interface ScrollAreaViewportProps extends BoxProps, ElementProps<'div'> {
  withoutScrollbars?: boolean;
}

function handleScrollKey(event: React.KeyboardEvent<HTMLDivElement>) {
  const { currentTarget: viewport, key } = event;
  if (
    event.target !== viewport ||
    viewport.tabIndex < 0 ||
    viewport.isContentEditable ||
    (viewport.getRootNode() as Document | ShadowRoot).activeElement !== viewport ||
    event.nativeEvent.isComposing ||
    event.altKey ||
    event.ctrlKey ||
    event.metaKey ||
    (event.shiftKey && key !== ' ')
  ) {
    return;
  }

  let delta: number;
  switch (key) {
    case 'ArrowLeft':
    case 'ArrowUp':
      delta = -40;
      break;
    case 'ArrowRight':
    case 'ArrowDown':
      delta = 40;
      break;
    case 'PageUp':
    case 'PageDown':
    case ' ':
      delta = key === 'PageUp' || event.shiftKey ? -viewport.clientHeight : viewport.clientHeight;
      break;
    case 'Home':
    case 'End':
      delta = key === 'Home' ? -viewport.scrollHeight : viewport.scrollHeight;
      break;
    default:
      return;
  }

  const horizontal = key === 'ArrowLeft' || key === 'ArrowRight';
  const style = getComputedStyle(viewport);
  if ((horizontal ? style.overflowX : style.overflowY) !== 'hidden') {
    return;
  }

  const position = horizontal ? 'scrollLeft' : 'scrollTop';
  const before = viewport[position];
  viewport.scrollBy({ [horizontal ? 'left' : 'top']: delta, behavior: 'instant' });
  if (viewport[position] !== before) {
    event.preventDefault();
  }
}

export function ScrollAreaViewport({
  children,
  style,
  ref,
  onWheel,
  onKeyDown,
  withoutScrollbars,
  ...others
}: ScrollAreaViewportProps) {
  const ctx = useScrollAreaContext();
  const rootRef = useMergedRef(ref, ctx.onViewportChange);

  const handleWheel = (event: React.WheelEvent<HTMLDivElement>) => {
    onWheel?.(event);

    // Fix for Windows: Allow horizontal scrolling even when vertical scroll is at boundaries
    // When at vertical boundaries, Windows tries to scroll the parent/page instead of allowing horizontal scroll
    if (ctx.scrollbarXEnabled && ctx.viewport && event.shiftKey) {
      const { scrollTop, scrollHeight, clientHeight, scrollWidth, clientWidth } = ctx.viewport;
      const isAtTop = scrollTop < 1;
      const isAtBottom = scrollTop >= scrollHeight - clientHeight - 1;
      const canScrollHorizontally = scrollWidth > clientWidth;

      if (canScrollHorizontally && (isAtTop || isAtBottom)) {
        event.stopPropagation();
      }
    }
  };

  return (
    <Box
      {...others}
      ref={rootRef}
      onWheel={handleWheel}
      onKeyDown={withoutScrollbars ? composeEventHandlers(onKeyDown, handleScrollKey) : onKeyDown}
      data-scrollarea-viewport
      style={{
        overflowX: ctx.scrollbarXEnabled ? 'scroll' : 'hidden',
        overflowY: ctx.scrollbarYEnabled ? 'scroll' : 'hidden',
        ...style,
      }}
    >
      <div {...ctx.getStyles('content')} ref={ctx.onContentChange}>
        {children}
      </div>
    </Box>
  );
}

ScrollAreaViewport.displayName = '@mantine/core/ScrollAreaViewport';
