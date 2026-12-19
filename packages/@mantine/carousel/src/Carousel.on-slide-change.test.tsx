import { act } from '@testing-library/react';
import { render } from '@mantine-tests/core';
import { Carousel } from './Carousel';

jest.mock('embla-carousel-react', () => {
  const listeners: Array<() => void> = [];
  let selected = 0;

  const api = {
    on: jest.fn((event: string, listener: () => void) => {
      if (event === 'select') {
        listeners.push(listener);
      }
    }),
    off: jest.fn((event: string, listener: () => void) => {
      if (event === 'select') {
        const index = listeners.indexOf(listener);
        if (index !== -1) {
          listeners.splice(index, 1);
        }
      }
    }),
    selectedScrollSnap: jest.fn(() => selected),
    scrollSnapList: jest.fn(() => [0, 1, 2]),
    scrollTo: jest.fn((index: number) => {
      selected = index;
      listeners.forEach((listener) => listener());
    }),
    scrollPrev: jest.fn(),
    scrollNext: jest.fn(),
    canScrollPrev: jest.fn(() => true),
    canScrollNext: jest.fn(() => true),
    reInit: jest.fn(),
  };

  return { __esModule: true, default: () => [jest.fn(), api], __mockApi: api };
});

describe('@mantine/carousel/Carousel onSlideChange', () => {
  it('reports each selection when two slides change in the same tick', () => {
    const { __mockApi: embla } = jest.requireMock('embla-carousel-react');
    const onSlideChange = jest.fn();

    render(
      <Carousel onSlideChange={onSlideChange}>
        <Carousel.Slide>1</Carousel.Slide>
        <Carousel.Slide>2</Carousel.Slide>
        <Carousel.Slide>3</Carousel.Slide>
      </Carousel>
    );

    act(() => {
      embla.scrollTo(1);
      embla.scrollTo(0);
    });

    expect(onSlideChange.mock.calls.map(([index]) => index)).toEqual([1, 0]);
  });
});
