import { createContext, use, useId } from 'react';
import {
  Box,
  BoxProps,
  CompoundStylesApiProps,
  ElementProps,
  factory,
  Factory,
  useProps,
} from '@mantine/core';
import { useCarouselContext } from '../Carousel.context';
import classes from '../Carousel.module.css';

export type CarouselSlideStylesNames = 'slide';

export interface CarouselSlideProps
  extends BoxProps, CompoundStylesApiProps<CarouselSlideFactory>, ElementProps<'div'> {}

export type CarouselSlideFactory = Factory<{
  props: CarouselSlideProps;
  ref: HTMLDivElement;
  stylesNames: CarouselSlideStylesNames;
  compound: true;
}>;

export const CarouselSlideLabelContext = createContext<string | ReadonlyMap<string, string> | null>(
  null
);

export const CarouselSlide = factory<CarouselSlideFactory>((props) => {
  const { classNames, className, style, styles, vars, mod, ...others } = useProps(
    'CarouselSlide',
    null,
    props
  );

  const ctx = useCarouselContext();
  const labels = use(CarouselSlideLabelContext);
  const slideId = useId();
  const defaultLabel =
    typeof labels === 'string' ? labels : (labels?.get(slideId) ?? 'Carousel slide');
  const slideProps = {
    ...ctx.getStyles('slide', { className, style, classNames, styles }),
    ...others,
  };
  const hasName = slideProps['aria-labelledby']?.trim() || slideProps.title?.trim();

  return (
    <Box
      mod={[{ orientation: ctx.orientation }, mod]}
      role="group"
      aria-roledescription="slide"
      data-mantine-carousel-slide-id={labels && typeof labels !== 'string' ? slideId : undefined}
      {...slideProps}
      aria-label={slideProps['aria-label'] ?? (hasName ? undefined : defaultLabel)}
    />
  );
});

CarouselSlide.classes = classes;
CarouselSlide.displayName = '@mantine/carousel/CarouselSlide';
