import { DirectionProvider } from '@mantine/core';
import { render, screen, tests, userEvent } from '@mantine-tests/core';
import { Carousel, CarouselProps, CarouselStylesNames } from './Carousel';

const defaultProps: CarouselProps = {
  children: (
    <>
      <Carousel.Slide>1</Carousel.Slide>
      <Carousel.Slide>2</Carousel.Slide>
      <Carousel.Slide>3</Carousel.Slide>
      <Carousel.Slide>4</Carousel.Slide>
    </>
  ),
  withIndicators: true,
};

describe('@mantine/carousel/Carousel', () => {
  tests.axe([<Carousel {...defaultProps} />]);

  tests.itSupportsSystemProps<CarouselProps, CarouselStylesNames>({
    component: Carousel,
    props: defaultProps,
    varsResolver: true,
    displayName: '@mantine/carousel/Carousel',
    stylesApiSelectors: [
      'root',
      'container',
      'control',
      'controls',
      'indicators',
      'slide',
      'viewport',
    ],
  });

  it('calls onNextSlide and onPreviousSlide when next/previous buttons are clicked', async () => {
    const onNextSlide = jest.fn();
    const onPreviousSlide = jest.fn();

    render(
      <Carousel
        nextControlProps={{ 'aria-label': 'Next slide' }}
        previousControlProps={{ 'aria-label': 'Previous slide' }}
        onNextSlide={onNextSlide}
        onPreviousSlide={onPreviousSlide}
      />
    );

    await userEvent.click(screen.getByLabelText('Next slide'));
    expect(onNextSlide).toHaveBeenCalledTimes(1);
    expect(onPreviousSlide).toHaveBeenCalledTimes(0);

    await userEvent.click(screen.getByLabelText('Previous slide'));
    expect(onNextSlide).toHaveBeenCalledTimes(1);
    expect(onPreviousSlide).toHaveBeenCalledTimes(1);
  });

  describe('arrow keys', () => {
    const setup = async (dir: 'ltr' | 'rtl', props?: CarouselProps) => {
      const onNextSlide = jest.fn();
      const onPreviousSlide = jest.fn();

      render(
        <DirectionProvider initialDirection={dir} detectDirection={false}>
          <Carousel onNextSlide={onNextSlide} onPreviousSlide={onPreviousSlide} {...props} />
        </DirectionProvider>
      );

      screen.getByLabelText('Next slide').focus();
      await userEvent.keyboard('{ArrowLeft}');
      const left = [onNextSlide.mock.calls.length, onPreviousSlide.mock.calls.length];
      await userEvent.keyboard('{ArrowRight}');
      const total = [onNextSlide.mock.calls.length, onPreviousSlide.mock.calls.length];

      return { left, total };
    };

    it('moves to the previous slide with ArrowLeft in LTR', async () => {
      expect(await setup('ltr')).toEqual({ left: [0, 1], total: [1, 1] });
    });

    it('moves to the next slide with ArrowLeft in RTL', async () => {
      expect(await setup('rtl')).toEqual({ left: [1, 0], total: [1, 1] });
    });

    it('does not mirror arrow keys of a vertical carousel in RTL', async () => {
      expect(await setup('rtl', { orientation: 'vertical' })).toEqual({
        left: [0, 1],
        total: [1, 1],
      });
    });
  });

  it('renders controls if withControls is true', () => {
    const { container } = render(<Carousel withControls />);
    expect(container.querySelector('.mantine-Carousel-controls')).toBeInTheDocument();
  });

  it('does not render controls if withControls is false', () => {
    const { container } = render(<Carousel withControls={false} />);
    expect(container.querySelector('.mantine-Carousel-controls')).not.toBeInTheDocument();
  });

  it('renders indicators if withIndicators is true', () => {
    const { container } = render(<Carousel withIndicators />);
    expect(container.querySelector('.mantine-Carousel-indicators')).toBeInTheDocument();
  });

  it('does not render indicators if withIndicators is false', () => {
    const { container } = render(<Carousel withIndicators={false} />);
    expect(container.querySelector('.mantine-Carousel-indicators')).not.toBeInTheDocument();
  });

  it('supports custom next/previous controls icons', () => {
    render(<Carousel nextControlIcon="Next icon" previousControlIcon="Previous icon" />);
    expect(screen.getByText('Next icon')).toBeInTheDocument();
    expect(screen.getByText('Previous icon')).toBeInTheDocument();
  });
});
