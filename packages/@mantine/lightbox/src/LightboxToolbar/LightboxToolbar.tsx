import { useMemo, useRef } from 'react';
import {
  Box,
  BoxProps,
  CompoundStylesApiProps,
  ElementProps,
  factory,
  Factory,
  UnstyledButton,
  useProps,
} from '@mantine/core';
import { useLightboxContext } from '../lightbox.context';
import { ToolbarItem, ToolbarItems } from '../lightbox.types';
import {
  createCloseToolbarItem,
  createDownloadToolbarItem,
  createFullscreenToolbarItem,
  createThumbnailsToolbarItem,
} from './toolbar-items';
import classes from '../Lightbox.module.css';

export type LightboxToolbarStylesNames = 'toolbar' | 'toolbarGroup' | 'toolbarButton' | 'counter';

export interface LightboxToolbarProps
  extends BoxProps, CompoundStylesApiProps<LightboxToolbarFactory>, ElementProps<'div'> {
  /** Custom toolbar items, overrides default toolbar actions. Can be a function that receives the current lightbox state and handlers. */
  toolbarItems?: ToolbarItems;
}

export type LightboxToolbarFactory = Factory<{
  props: LightboxToolbarProps;
  ref: HTMLDivElement;
  stylesNames: LightboxToolbarStylesNames;
  compound: true;
}>;

export const LightboxToolbar = factory<LightboxToolbarFactory>((props) => {
  const { classNames, className, style, styles, vars, toolbarItems, ...others } = useProps(
    'LightboxToolbar',
    null,
    props
  );

  const ctx = useLightboxContext();
  const stylesApiProps = { classNames, styles };
  const currentSlide = ctx.slides[ctx.currentIndex];
  const { getHandoffRef } = ctx;
  const closeRef = useRef<HTMLButtonElement>(null);
  const downloadRef = useMemo(() => getHandoffRef(closeRef), [getHandoffRef]);

  const defaultItems: ToolbarItem[] = [];

  if (ctx.withThumbnails) {
    defaultItems.push(
      createThumbnailsToolbarItem(ctx.toggleThumbnails, ctx.thumbnailsVisible, ctx.labels)
    );
  }

  if (ctx.withFullscreen) {
    defaultItems.push(
      createFullscreenToolbarItem(ctx.toggleFullscreen, ctx.isFullscreen, ctx.labels)
    );
  }

  if (ctx.withDownload && currentSlide && currentSlide.type !== 'custom') {
    defaultItems.push(createDownloadToolbarItem(currentSlide.src, ctx.labels));
  }

  defaultItems.push(createCloseToolbarItem(ctx.onClose, ctx.labels));

  const items =
    typeof toolbarItems === 'function'
      ? toolbarItems({
          slides: ctx.slides,
          currentIndex: ctx.currentIndex,
          setIndex: ctx.setIndex,
          next: ctx.next,
          prev: ctx.prev,
          close: ctx.onClose,
          thumbnailsVisible: ctx.thumbnailsVisible,
          toggleThumbnails: ctx.toggleThumbnails,
          isFullscreen: ctx.isFullscreen,
          toggleFullscreen: ctx.toggleFullscreen,
          zoomed: ctx.zoomed,
          toggleZoom: ctx.toggleZoom,
          labels: ctx.labels,
        })
      : (toolbarItems ?? defaultItems);
  const getToggleProps = (item: ToolbarItem) =>
    item.key === 'thumbnails' && ctx.withThumbnails
      ? {
          'aria-expanded': ctx.thumbnailsVisible,
          'aria-controls':
            ctx.thumbnailsVisible || ctx.transitionDuration > 0 ? ctx.thumbnailsId : undefined,
        }
      : null;

  const defaultRefs: Record<string, React.Ref<HTMLButtonElement> | undefined> = {
    download: downloadRef,
    close: closeRef,
  };

  const renderItem = (item: ToolbarItem) => (
    <UnstyledButton
      key={item.key}
      ref={toolbarItems ? undefined : defaultRefs[item.key]}
      {...ctx.getStyles('toolbarButton', stylesApiProps)}
      mod="reduce-motion"
      tabIndex={0}
      aria-label={item.label}
      {...getToggleProps(item)}
      onClick={item.onClick}
    >
      {item.icon}
    </UnstyledButton>
  );

  const leftItems = items.filter((item) => item.position === 'left');
  const rightItems = items.filter((item) => item.position !== 'left');

  return (
    <Box
      {...ctx.getStyles('toolbar', { className, style, classNames, styles })}
      data-lightbox-backdrop
      {...others}
    >
      <div {...ctx.getStyles('toolbarGroup', stylesApiProps)} data-lightbox-backdrop>
        {leftItems.map(renderItem)}
      </div>

      <span {...ctx.getStyles('counter', stylesApiProps)} aria-hidden="true">
        {ctx.slides.length > 0 ? `${ctx.currentIndex + 1} / ${ctx.slides.length}` : null}
      </span>

      <div {...ctx.getStyles('toolbarGroup', stylesApiProps)} data-lightbox-backdrop>
        {rightItems.map(renderItem)}
      </div>
    </Box>
  );
});

LightboxToolbar.classes = classes;
LightboxToolbar.displayName = '@mantine/lightbox/LightboxToolbar';
