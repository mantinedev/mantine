import { useEffect, useMemo, useRef } from 'react';
import useEmblaCarousel from 'embla-carousel-react';
import {
  BoxProps,
  Collapse,
  CompoundStylesApiProps,
  ElementProps,
  factory,
  Factory,
  UnstyledButton,
  UnstyledButtonProps,
  useDirection,
  useProps,
} from '@mantine/core';
import { useMergedRef } from '@mantine/hooks';
import { DEFAULT_LABELS } from '../default-labels';
import { useLightboxContext } from '../lightbox.context';
import { getSlideThumbSrc, isImageSlide } from '../slide-utils';
import classes from '../Lightbox.module.css';

export type LightboxThumbnailsStylesNames =
  | 'thumbnails'
  | 'thumbnailsViewport'
  | 'thumbnailsContainer'
  | 'thumbnail'
  | 'thumbnailImage';

export interface LightboxThumbnailsProps
  extends
    BoxProps,
    CompoundStylesApiProps<LightboxThumbnailsFactory>,
    ElementProps<'div', 'onTransitionEnd' | 'onTransitionStart'> {}

export type LightboxThumbnailsFactory = Factory<{
  props: LightboxThumbnailsProps;
  ref: HTMLDivElement;
  stylesNames: LightboxThumbnailsStylesNames;
  compound: true;
}>;

const thumbnailContextKeys = [
  'aria-description',
  'aria-describedby',
  'aria-labelledby',
  'title',
  'role',
  'component',
  'renderRoot',
];

function hasThumbnailContext(props: UnstyledButtonProps) {
  return [props, props.attributes?.root].some(
    (source) =>
      source &&
      Object.entries(source).some(
        ([key, value]) => value !== undefined && thumbnailContextKeys.includes(key)
      )
  );
}

export const LightboxThumbnails = factory<LightboxThumbnailsFactory>((props) => {
  const { classNames, className, style, styles, vars, ...others } = useProps(
    'LightboxThumbnails',
    null,
    props
  );

  const ctx = useLightboxContext();
  const buttonDefaults = useProps<UnstyledButtonProps, null>('UnstyledButton', null, {});
  const stylesApiProps = { classNames, styles };
  const { getHandoffRef } = ctx;
  const lastRef = useRef<HTMLButtonElement>(null);
  const thumbnailRef = useMemo(() => getHandoffRef(lastRef), [getHandoffRef]);
  const lastThumbnailRef = useMergedRef(thumbnailRef, lastRef);

  const { dir } = useDirection();

  const [thumbsRef, thumbsEmbla] = useEmblaCarousel({
    containScroll: 'keepSnaps',
    dragFree: true,
    direction: dir,
    active: ctx.withThumbnails,
  });

  useEffect(() => {
    if (thumbsEmbla) {
      thumbsEmbla.scrollTo(ctx.currentIndex);
    }
  }, [ctx.currentIndex, thumbsEmbla]);

  if (!ctx.withThumbnails) {
    return null;
  }

  const describeThumbnails =
    ctx.labels.thumbnailLabel === DEFAULT_LABELS.thumbnailLabel &&
    !hasThumbnailContext(buttonDefaults);

  const thumbnails = ctx.slides.map((slide, index) => {
    const active = index === ctx.currentIndex;
    const last = ctx.thumbnailsVisible && index === ctx.slides.length - 1;
    const thumbSrc = getSlideThumbSrc(slide);
    const thumbnailProps = ctx.getStyles('thumbnail', stylesApiProps);
    const label = ctx.labels.thumbnailLabel(index + 1, ctx.slides.length);
    const description =
      describeThumbnails &&
      !hasThumbnailContext(thumbnailProps) &&
      isImageSlide(slide) &&
      !slide.renderThumb &&
      slide.thumbSrc === undefined &&
      thumbSrc &&
      slide.alt?.trim().replace(/\s+/g, ' ');

    return (
      <UnstyledButton
        key={index}
        ref={last ? lastThumbnailRef : thumbnailRef}
        {...thumbnailProps}
        mod="reduce-motion"
        tabIndex={0}
        data-active={active || undefined}
        aria-label={label}
        {...(description && description !== label && { 'aria-description': description })}
        aria-current={active || undefined}
        onClick={() => ctx.setIndex(index)}
      >
        {slide.renderThumb ? (
          slide.renderThumb({ active })
        ) : thumbSrc ? (
          <img
            {...ctx.getStyles('thumbnailImage', stylesApiProps)}
            src={thumbSrc}
            alt=""
            loading="lazy"
            draggable={false}
          />
        ) : null}
      </UnstyledButton>
    );
  });

  return (
    <Collapse
      expanded={ctx.thumbnailsVisible}
      transitionDuration={ctx.transitionDuration}
      keepMounted={false}
      id={ctx.thumbnailsId}
      data-lightbox-backdrop
      {...ctx.getStyles('thumbnails', { className, style, classNames, styles })}
      {...others}
    >
      <div
        {...ctx.getStyles('thumbnailsViewport', stylesApiProps)}
        ref={thumbsRef}
        data-lightbox-backdrop
      >
        <div {...ctx.getStyles('thumbnailsContainer', stylesApiProps)} data-lightbox-backdrop>
          {thumbnails}
        </div>
      </div>
    </Collapse>
  );
});

LightboxThumbnails.classes = classes;
LightboxThumbnails.displayName = '@mantine/lightbox/LightboxThumbnails';
