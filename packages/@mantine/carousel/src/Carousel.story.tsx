import { Box } from '@mantine/core';
import { Carousel } from './Carousel';

export default { title: 'Carousel' };

const slides = (
  <>
    <Carousel.Slide bg="pink.1">
      <Box bg="pink.5">Slide 1</Box>
    </Carousel.Slide>
    <Carousel.Slide bg="pink.1">
      <Box bg="pink.5">Slide 2</Box>
    </Carousel.Slide>
    <Carousel.Slide bg="pink.1">
      <Box bg="pink.5">Slide 3</Box>
    </Carousel.Slide>
    <Carousel.Slide bg="pink.1">
      <Box bg="pink.5">Slide 4</Box>
    </Carousel.Slide>
  </>
);

export function Usage() {
  return (
    <div style={{ padding: 40 }}>
      <Carousel
        slideGap="md"
        slideSize={{ base: '100%', '400px': '50%', '600px': '33.333333%' }}
        height={200}
        withIndicators
        emblaOptions={{ align: 'start' }}
        type="container"
      >
        {slides}
      </Carousel>
    </div>
  );
}
