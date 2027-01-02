import { useMemo, useRef } from 'react';
import {
  Box,
  BoxProps,
  CompoundStylesApiProps,
  ElementProps,
  factory,
  Factory,
  UnstyledButton,
  useMantineContext,
  useMantineTheme,
  useProps,
} from '@mantine/core';
import { useLightboxContext } from '../lightbox.context';
import { ToolbarItem, ToolbarItems } from '../lightbox.types';
import { isImageSlide } from '../slide-utils';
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

const presentationKeys = ['id', 'className', 'style', 'attributes'];
const availabilityKeys = ['data-disabled', 'data-hidden', 'data-inactive'];

function isStockDownloadPart(props?: Record<string, any>) {
  if (typeof props === 'function') {
    return false;
  }

  return [props, props?.attributes?.root].every(
    (source) =>
      !source ||
      (source.style?.display !== 'none' &&
        source.style?.visibility !== 'hidden' &&
        Object.entries(source).every(
          ([key, value]) =>
            value === undefined ||
            presentationKeys.includes(key) ||
            (key.startsWith('data-') && !availabilityKeys.includes(key))
        ))
  );
}

export const LightboxToolbar = factory<LightboxToolbarFactory>((props) => {
  const { classNames, className, style, styles, vars, toolbarItems, ...others } = useProps(
    'LightboxToolbar',
    null,
    props
  );

  const ctx = useLightboxContext();
  const { stylesTransform } = useMantineContext();
  const buttonTheme = useMantineTheme().components.UnstyledButton;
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

  const leftItems = items.filter((item) => item.position === 'left');
  const rightItems = items.filter((item) => item.position !== 'left');
  const toolbarProps = ctx.getStyles('toolbar', { className, style, classNames, styles });
  const downloadTarget =
    items === defaultItems &&
    ctx.withDownload &&
    ctx.opened &&
    !ctx.hasCustomDownloadLabel &&
    currentSlide &&
    isImageSlide(currentSlide) &&
    typeof currentSlide.alt === 'string' &&
    typeof currentSlide.src === 'string' &&
    currentSlide.src.trim() &&
    !stylesTransform &&
    !buttonTheme?.styles &&
    !buttonTheme?.classNames &&
    !buttonTheme?.vars
      ? currentSlide.alt.trim().replace(/\s+/g, ' ')
      : undefined;

  const renderGroup = (group: ToolbarItem[]) => {
    const groupProps = ctx.getStyles('toolbarGroup', stylesApiProps);
    const renderItem = (item: ToolbarItem) => {
      const buttonProps = ctx.getStyles('toolbarButton', stylesApiProps);
      const describeDownload =
        downloadTarget &&
        item.key === 'download' &&
        downloadTarget.toLowerCase() !== item.label.toLowerCase() &&
        [others, toolbarProps, groupProps, buttonProps, buttonTheme?.defaultProps].every(
          isStockDownloadPart
        );

      return (
        <UnstyledButton
          key={item.key}
          ref={toolbarItems ? undefined : defaultRefs[item.key]}
          {...buttonProps}
          mod="reduce-motion"
          tabIndex={0}
          aria-label={item.label}
          {...(describeDownload && { 'aria-description': downloadTarget })}
          {...getToggleProps(item)}
          onClick={item.onClick}
        >
          {item.icon}
        </UnstyledButton>
      );
    };

    return (
      <div {...groupProps} data-lightbox-backdrop>
        {group.map(renderItem)}
      </div>
    );
  };

  return (
    <Box {...toolbarProps} data-lightbox-backdrop {...others}>
      {renderGroup(leftItems)}

      <span {...ctx.getStyles('counter', stylesApiProps)} aria-hidden="true">
        {ctx.slides.length > 0 ? `${ctx.currentIndex + 1} / ${ctx.slides.length}` : null}
      </span>

      {renderGroup(rightItems)}
    </Box>
  );
});

LightboxToolbar.classes = classes;
LightboxToolbar.displayName = '@mantine/lightbox/LightboxToolbar';
