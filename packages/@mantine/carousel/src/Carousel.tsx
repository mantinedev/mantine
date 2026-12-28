import { Children, useCallback, useEffect, useRef, useState } from 'react';
import { EmblaCarouselType, EmblaOptionsType, EmblaPluginType } from 'embla-carousel';
import useEmblaCarousel from 'embla-carousel-react';
import {
  AccordionChevron,
  Box,
  BoxProps,
  createVarsResolver,
  DataAttributes,
  ElementProps,
  factory,
  Factory,
  getSpacing,
  MantineSpacing,
  rem,
  StyleProp,
  StylesApiProps,
  UnstyledButton,
  useDirection,
  useProps,
  useRandomClassName,
  useStyles,
  VisuallyHidden,
} from '@mantine/core';
import { useId, useIsomorphicEffect, useMergedRef } from '@mantine/hooks';
import { CarouselProvider, CarouselContextValue } from './Carousel.context';
import { CarouselSlide } from './CarouselSlide/CarouselSlide';
import { CarouselSlides } from './CarouselSlides';
import {
  CarouselContainerVariables,
  CarouselVariables,
} from './CarouselVariables/CarouselVariables';
import { getChevronRotation } from './get-chevron-rotation';
import classes from './Carousel.module.css';

export type CarouselStylesNames =
  | 'slide'
  | 'root'
  | 'viewport'
  | 'container'
  | 'controls'
  | 'control'
  | 'indicators'
  | 'indicator';

export type CarouselCssVariables = {
  root: '--carousel-height' | '--carousel-control-size' | '--carousel-controls-offset';
};

export interface CarouselProps
  extends BoxProps, StylesApiProps<CarouselFactory>, ElementProps<'div'> {
  /** Options passed down to embla carousel */
  emblaOptions?: EmblaOptionsType;

  /** `Carousel.Slide` components @category appearance */
  children?: React.ReactNode;

  /** Called when next slide is shown @category behavior */
  onNextSlide?: () => void;

  /** Called when previous slider is shown @category behavior */
  onPreviousSlide?: () => void;

  /** Called with slide index when slide changes @category behavior */
  onSlideChange?: (index: number) => void;

  /** Get embla API as ref */
  getEmblaApi?: (embla: EmblaCarouselType) => void;

  /** Props passed down to next control */
  nextControlProps?: React.ComponentProps<'button'>;

  /** Props passed down to previous control */
  previousControlProps?: React.ComponentProps<'button'>;

  /** Controls size of the next and previous controls @default 26 @category appearance */
  controlSize?: React.CSSProperties['width'];

  /** Controls position of the next and previous controls, key of `theme.spacing` or any valid CSS value @default 'sm' @category appearance */
  controlsOffset?: MantineSpacing;

  /** Controls slide width based on viewport width @default '100%' @category appearance */
  slideSize?: StyleProp<string | number>;

  /** Key of theme.spacing or number to set gap between slides @category appearance */
  slideGap?: StyleProp<MantineSpacing>;

  /** Carousel orientation @default 'horizontal' @category appearance */
  orientation?: 'horizontal' | 'vertical';

  /** Determines type of queries used for responsive styles @default 'media' @category appearance */
  type?: 'media' | 'container';

  /** Slides container `height`, required for vertical orientation @category appearance */
  height?: React.CSSProperties['height'];

  /** Determines whether gap between slides should be treated as part of the slide size @default true @category appearance */
  includeGapInSize?: boolean;

  /** Index of initial slide @category state */
  initialSlide?: number;

  /** Determines whether next/previous controls should be displayed @default true @category appearance */
  withControls?: boolean;

  /** Determines whether indicators should be displayed @default false @category appearance */
  withIndicators?: boolean;

  /** A list of embla plugins */
  plugins?: EmblaPluginType[];

  /** Icon of the next control @category appearance */
  nextControlIcon?: React.ReactNode;

  /** Icon of the previous control @category appearance */
  previousControlIcon?: React.ReactNode;

  /** Determines whether arrow key should switch slides @default true @category behavior */
  withKeyboardEvents?: boolean;

  /** Function to get props for indicator button */
  getIndicatorProps?: (index: number) => ElementProps<'button'> & DataAttributes;
}

export type CarouselFactory = Factory<{
  props: CarouselProps;
  ref: HTMLDivElement;
  stylesNames: CarouselStylesNames;
  vars: CarouselCssVariables;
  staticComponents: {
    Slide: typeof CarouselSlide;
  };
}>;

const defaultProps = {
  controlSize: 26,
  controlsOffset: 'sm',
  slideSize: '100%',
  slideGap: 0,
  orientation: 'horizontal',
  includeGapInSize: true,
  initialSlide: 0,
  withControls: true,
  withIndicators: false,
  withKeyboardEvents: true,
  type: 'media',
} satisfies Partial<CarouselProps>;

const defaultEmblaOptions: EmblaOptionsType = {
  align: 'center',
  loop: false,
  slidesToScroll: 1,
  dragFree: false,
  inViewThreshold: 0,
  skipSnaps: false,
  containScroll: 'trimSnaps',
};

const varsResolver = createVarsResolver<CarouselFactory>(
  (_, { height, controlSize, controlsOffset }) => ({
    root: {
      '--carousel-height': rem(height),
      '--carousel-control-size': rem(controlSize),
      '--carousel-controls-offset': getSpacing(controlsOffset),
    },
  })
);

export const Carousel = factory<CarouselFactory>((_props) => {
  const props = useProps('Carousel', defaultProps, _props);
  const {
    classNames,
    className,
    style,
    styles,
    unstyled,
    vars,
    children,
    getEmblaApi,
    onNextSlide,
    onPreviousSlide,
    onSlideChange,
    nextControlProps,
    previousControlProps,
    controlSize,
    controlsOffset,
    slideSize,
    slideGap,
    orientation,
    height,
    includeGapInSize,
    initialSlide,
    withControls,
    withIndicators,
    plugins,
    nextControlIcon,
    previousControlIcon,
    withKeyboardEvents,
    mod,
    type,
    emblaOptions,
    attributes,
    getIndicatorProps,
    id,
    ...others
  } = props;

  const getStyles = useStyles<CarouselFactory>({
    name: 'Carousel',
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

  const _id = useId(id);
  const slidesId = `${_id}-slides`;

  const responsiveClassName = useRandomClassName();
  const { dir } = useDirection();

  const [emblaRefElement, embla] = useEmblaCarousel(
    {
      axis: orientation === 'horizontal' ? 'x' : 'y',
      direction: orientation === 'horizontal' ? dir : undefined,
      startIndex: initialSlide,
      ...defaultEmblaOptions,
      ...emblaOptions,
    },
    plugins
  );

  const [selected, setSelected] = useState(0);
  const [slidesCount, setSlidesCount] = useState(0);
  const indicatorsRef = useRef<HTMLDivElement>(null);
  const mergedIndicatorsRef = useMergedRef(indicatorsRef, attributes?.indicators?.ref);
  const removedIndicator = useRef<Element | null>(null);

  const handleScroll = useCallback((index: number) => embla && embla.scrollTo(index), [embla]);

  const handleSelect = useCallback(() => {
    if (!embla) {
      return;
    }
    const slide = embla.selectedScrollSnap();
    setSelected(slide);
    slide !== selected && onSlideChange?.(slide);
  }, [embla, setSelected, onSlideChange, selected]);

  const handlePrevious = useCallback(() => {
    embla?.scrollPrev();
    onPreviousSlide?.();
  }, [embla, onPreviousSlide]);

  const handleNext = useCallback(() => {
    embla?.scrollNext();
    onNextSlide?.();
  }, [embla, onNextSlide]);

  const handleKeydown = useCallback(
    (event: React.KeyboardEvent<HTMLDivElement>) => {
      const target = event.target as HTMLElement;
      if (
        target.isContentEditable ||
        target.matches('input, textarea, select') ||
        indicatorsRef.current?.contains(target)
      ) {
        return;
      }

      if (withKeyboardEvents) {
        if (event.key === 'ArrowRight') {
          event.preventDefault();
          handleNext();
        }

        if (event.key === 'ArrowLeft') {
          event.preventDefault();
          handlePrevious();
        }

        if (event.key === 'Home') {
          event.preventDefault();
          embla?.scrollTo(0);
        }

        if (event.key === 'End') {
          event.preventDefault();
          embla?.scrollTo(embla.scrollSnapList().length - 1);
        }
      }
    },
    [embla, handleNext, handlePrevious, withKeyboardEvents]
  );

  useEffect(() => {
    if (embla) {
      getEmblaApi?.(embla);
      handleSelect();
      setSlidesCount(embla.scrollSnapList().length);
      embla.on('select', handleSelect);

      return () => {
        embla.off('select', handleSelect);
      };
    }

    return undefined;
  }, [embla, emblaOptions?.slidesToScroll, handleSelect]);

  useEffect(() => {
    if (embla) {
      embla.reInit();
      const count = embla.scrollSnapList().length;
      const group = indicatorsRef.current;
      const active = (group?.getRootNode() as Document | ShadowRoot | undefined)?.activeElement;
      if (
        group &&
        active?.parentElement === group &&
        Array.from(group.children).indexOf(active) >= count
      ) {
        removedIndicator.current = active;
      }

      setSlidesCount(count);
      setSelected(embla.selectedScrollSnap());
    }
  }, [Children.toArray(children).length, emblaOptions?.slidesToScroll]);

  useIsomorphicEffect(() => {
    const group = indicatorsRef.current;
    const previous = removedIndicator.current;
    removedIndicator.current = null;
    if (group && previous && !previous.isConnected) {
      const active = (group.getRootNode() as Document | ShadowRoot).activeElement;
      if (!active || active === group.ownerDocument.body) {
        const buttons = group.querySelectorAll<HTMLButtonElement>(
          ':scope > button:enabled:not([aria-disabled="true"])'
        );
        buttons[buttons.length - 1]?.focus();
      }
    }
  }, [slidesCount]);

  const canScrollPrev = embla?.canScrollPrev() || false;
  const canScrollNext = embla?.canScrollNext() || false;

  const handleIndicatorKeyDown = useCallback(
    (event: React.KeyboardEvent<HTMLButtonElement>, index: number) => {
      const isHorizontal = orientation === 'horizontal';
      const nextKey = isHorizontal ? 'ArrowRight' : 'ArrowDown';
      const prevKey = isHorizontal ? 'ArrowLeft' : 'ArrowUp';

      if (event.key === nextKey) {
        event.preventDefault();
        const nextIndex = index < slidesCount - 1 ? index + 1 : 0;
        handleScroll(nextIndex);
        const nextIndicator = event.currentTarget.parentElement?.children[nextIndex] as HTMLElement;
        nextIndicator?.focus();
      }

      if (event.key === prevKey) {
        event.preventDefault();
        const prevIndex = index > 0 ? index - 1 : slidesCount - 1;
        handleScroll(prevIndex);
        const prevIndicator = event.currentTarget.parentElement?.children[prevIndex] as HTMLElement;
        prevIndicator?.focus();
      }

      if (event.key === 'Home') {
        event.preventDefault();
        handleScroll(0);
        const firstIndicator = event.currentTarget.parentElement?.children[0] as HTMLElement;
        firstIndicator?.focus();
      }

      if (event.key === 'End') {
        event.preventDefault();
        handleScroll(slidesCount - 1);
        const lastIndicator = event.currentTarget.parentElement?.children[
          slidesCount - 1
        ] as HTMLElement;
        lastIndicator?.focus();
      }
    },
    [orientation, slidesCount, handleScroll]
  );

  const indicators = Array(slidesCount)
    .fill(0)
    .map((_, index) => (
      <UnstyledButton
        {...getStyles('indicator')}
        key={index}
        aria-label={`Go to slide ${index + 1}`}
        aria-current={index === selected || undefined}
        data-active={index === selected || undefined}
        onClick={() => handleScroll(index)}
        onKeyDown={(event) => handleIndicatorKeyDown(event, index)}
        data-orientation={orientation}
        onMouseDown={(event) => event.preventDefault()}
        {...getIndicatorProps?.(index)}
      />
    ));

  return (
    <CarouselProvider value={{ getStyles, orientation }}>
      {type === 'container' ? (
        <CarouselContainerVariables {...props} selector={`.${responsiveClassName}`} />
      ) : (
        <CarouselVariables {...props} selector={`.${responsiveClassName}`} />
      )}

      <Box
        role="region"
        aria-roledescription="carousel"
        {...getStyles('root', { className: responsiveClassName })}
        {...others}
        id={_id}
        mod={[{ orientation, 'include-gap-in-size': includeGapInSize }, mod]}
        onKeyDownCapture={handleKeydown}
      >
        <VisuallyHidden role="status" aria-live="polite" aria-atomic="true">
          {slidesCount > 0 && `Slide ${selected + 1} of ${slidesCount}`}
        </VisuallyHidden>

        {withControls && (
          <div {...getStyles('controls')} data-orientation={orientation}>
            <UnstyledButton
              aria-controls={slidesId}
              aria-label="Previous slide"
              aria-disabled={!canScrollPrev}
              data-inactive={!canScrollPrev || undefined}
              data-type="previous"
              tabIndex={canScrollPrev ? 0 : -1}
              {...previousControlProps}
              {...getStyles('control', {
                className: previousControlProps?.className,
                style: previousControlProps?.style,
              })}
              onClick={(event) => {
                handlePrevious();
                previousControlProps?.onClick?.(event);
              }}
            >
              {typeof previousControlIcon !== 'undefined' ? (
                previousControlIcon
              ) : (
                <AccordionChevron
                  style={{
                    transform: `rotate(${getChevronRotation({
                      dir,
                      orientation,
                      direction: 'previous',
                    })}deg)`,
                  }}
                />
              )}
            </UnstyledButton>

            <UnstyledButton
              aria-controls={slidesId}
              aria-label="Next slide"
              aria-disabled={!canScrollNext}
              data-inactive={!canScrollNext || undefined}
              data-type="next"
              tabIndex={canScrollNext ? 0 : -1}
              {...getStyles('control', {
                className: nextControlProps?.className,
                style: nextControlProps?.style,
              })}
              {...nextControlProps}
              onClick={(event) => {
                handleNext();
                nextControlProps?.onClick?.(event);
              }}
            >
              {typeof nextControlIcon !== 'undefined' ? (
                nextControlIcon
              ) : (
                <AccordionChevron
                  style={{
                    transform: `rotate(${getChevronRotation({
                      dir,
                      orientation,
                      direction: 'next',
                    })}deg)`,
                  }}
                />
              )}
            </UnstyledButton>
          </div>
        )}

        <div
          {...getStyles('viewport')}
          ref={emblaRefElement}
          data-type={type}
          data-orientation={orientation}
        >
          <CarouselSlides
            {...getStyles('container', { className: responsiveClassName })}
            id={slidesId}
            data-orientation={orientation}
          >
            {children}
          </CarouselSlides>
        </div>

        {withIndicators && (
          <div
            {...getStyles('indicators')}
            ref={mergedIndicatorsRef}
            role="group"
            aria-label="Slides"
            data-orientation={orientation}
          >
            {indicators}
          </div>
        )}
      </Box>
    </CarouselProvider>
  );
});

Carousel.classes = classes;
Carousel.varsResolver = varsResolver;
Carousel.displayName = '@mantine/carousel/Carousel';
Carousel.Slide = CarouselSlide;

export namespace Carousel {
  export type Props = CarouselProps;
  export type CssVariables = CarouselCssVariables;
  export type Factory = CarouselFactory;
  export type StylesNames = CarouselStylesNames;
  export type ContextValue = CarouselContextValue;
}
