import { useEffect } from 'react';
import useEmblaCarousel from 'embla-carousel-react';
import {
  BoxProps,
  Collapse,
  CompoundStylesApiProps,
  ElementProps,
  factory,
  Factory,
  UnstyledButton,
  useDirection,
  useProps,
} from '@mantine/core';
import { useLightboxContext } from '../lightbox.context';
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

export const LightboxThumbnails = factory<LightboxThumbnailsFactory>((props) => {
  const { classNames, className, style, styles, vars, ...others } = useProps(
    'LightboxThumbnails',
    null,
    props
  );

  const ctx = useLightboxContext();
  const stylesApiProps = { classNames, styles };

  const { dir } = useDirection();

  // The second carousel is only built when the strip can actually be shown – `active: false`
  // makes Embla skip its listeners and measurements entirely, so a lightbox without
  // thumbnails does not pay for an instance it never renders.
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

  const thumbnails = ctx.slides.map((slide, index) => {
    const active = index === ctx.currentIndex;
    const thumbSrc =
      slide.thumbSrc ??
      (slide.type === 'video' ? slide.poster : undefined) ??
      (slide.type === 'image' || slide.type === undefined ? slide.src : undefined);

    return (
      <UnstyledButton
        key={index}
        {...ctx.getStyles('thumbnail', stylesApiProps)}
        mod="reduce-motion"
        data-active={active || undefined}
        aria-label={ctx.labels.thumbnailLabel(index + 1, ctx.slides.length)}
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
      data-lightbox-thumbnails
      {...ctx.getStyles('thumbnails', { className, style, classNames, styles })}
      {...others}
    >
      <div {...ctx.getStyles('thumbnailsViewport', stylesApiProps)} ref={thumbsRef}>
        <div {...ctx.getStyles('thumbnailsContainer', stylesApiProps)}>{thumbnails}</div>
      </div>
    </Collapse>
  );
});

LightboxThumbnails.classes = classes;
LightboxThumbnails.displayName = '@mantine/lightbox/LightboxThumbnails';
