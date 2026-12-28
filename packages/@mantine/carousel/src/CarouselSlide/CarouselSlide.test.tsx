import { createRef, forwardRef, Fragment, useState } from 'react';
import { act, fireEvent, within } from '@testing-library/react';
import { hydrateRoot } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import { HeadlessMantineProvider } from '@mantine/core';
import { createContextContainer, render, screen, tests } from '@mantine-tests/core';
import { Carousel } from '../Carousel';
import { CarouselSlide, CarouselSlideProps, CarouselSlideStylesNames } from './CarouselSlide';

const TestContainer = createContextContainer(CarouselSlide, Carousel, {});

const defaultProps: CarouselSlideProps = {};

describe('@mantine/carousel/CarouselSlide', () => {
  tests.itSupportsSystemProps<CarouselSlideProps, CarouselSlideStylesNames>({
    component: TestContainer,
    props: defaultProps,
    displayName: '@mantine/carousel/CarouselSlide',
    stylesApiSelectors: ['slide'],
    providerStylesApi: false,
    selector: '.mantine-Carousel-slide',
    stylesApiName: 'Carousel',
    compound: true,
  });

  tests.itThrowsContextError({
    component: CarouselSlide,
    props: defaultProps,
    error: 'Carousel component was not found in tree',
  });

  it('names the vertical slide groups in order before and after hydration', async () => {
    const ui = (
      <HeadlessMantineProvider env="test">
        <Carousel
          id="trail"
          aria-label="Trail map"
          orientation="vertical"
          height={160}
          initialSlide={1}
        >
          <>
            <Carousel.Slide>Dune trail</Carousel.Slide>
            {null}
            <>
              <CarouselSlide>Jetty trail</CarouselSlide>
              <Carousel.Slide>Reef trail</Carousel.Slide>
            </>
          </>
        </Carousel>
      </HeadlessMantineProvider>
    );
    const container = document.createElement('div');
    container.innerHTML = renderToString(ui);
    const groups = within(container).getAllByRole('group');
    expect(groups).toHaveLength(3);
    groups.forEach((group, index) => {
      expect(group).toHaveAccessibleName(`${index + 1} of 3`);
      expect(group).toHaveAttribute('aria-roledescription', 'slide');
    });

    const onRecoverableError = jest.fn();
    let root: ReturnType<typeof hydrateRoot>;
    await act(async () => {
      root = hydrateRoot(container, ui, { onRecoverableError });
    });
    try {
      expect(onRecoverableError).not.toHaveBeenCalled();
      groups.forEach((group, index) => {
        expect(within(container).getByRole('group', { name: `${index + 1} of 3` })).toBe(group);
      });
    } finally {
      act(() => root.unmount());
    }
  });

  it('counts named slides and uses the ordinal only when no name was supplied', () => {
    render(
      <Carousel>
        <Carousel.Slide aria-label="Dune">First</Carousel.Slide>
        <Carousel.Slide aria-labelledby="jetty">
          <h2 id="jetty">Jetty</h2>
        </Carousel.Slide>
        <Carousel.Slide title="Reef">Third</Carousel.Slide>
        <Carousel.Slide>Lagoon</Carousel.Slide>
      </Carousel>
    );

    expect(screen.getByRole('group', { name: 'Dune' })).toHaveTextContent('First');
    expect(screen.getByRole('group', { name: 'Jetty' })).not.toHaveAttribute('aria-label');
    expect(screen.getByRole('group', { name: 'Reef' })).not.toHaveAttribute('aria-label');
    expect(screen.getByRole('group', { name: '4 of 4' })).toHaveTextContent('Lagoon');
  });

  it('keeps a focused draft when a slide is wrapped in an unkeyed fragment', () => {
    const editor = (
      <Carousel.Slide key="editor">
        <input aria-label="Draft" />
      </Carousel.Slide>
    );
    const { rerender } = render(<Carousel>{editor}</Carousel>);
    const input = screen.getByRole('textbox');
    input.focus();
    fireEvent.change(input, { target: { value: 'Dune' } });
    rerender(
      <Carousel>
        <>
          {editor}
          <Carousel.Slide key="second">Reef</Carousel.Slide>
        </>
      </Carousel>
    );
    expect(screen.getByRole('textbox')).toBe(input);
    expect(input).toHaveFocus();
    expect(input).toHaveValue('Dune');
    expect(screen.getByRole('group', { name: '1 of 2' })).toContainElement(input);
    rerender(<Carousel>{editor}</Carousel>);
    expect(input).toHaveFocus();
    expect(input).toHaveValue('Dune');
    expect(screen.getByRole('group', { name: '1 of 1' })).toContainElement(input);
  });

  it('excludes custom roots that render no slide from the physical count', async () => {
    function OptionalSlide(props: React.ComponentProps<'div'>) {
      const [shown, setShown] = useState(true);
      return shown ? (
        <div {...props}>
          <button type="button" onClick={() => setShown(false)}>
            Remove slide
          </button>
        </div>
      ) : null;
    }

    render(
      <Carousel emblaOptions={{ watchSlides: false }}>
        <Carousel.Slide>Dune</Carousel.Slide>
        <Carousel.Slide renderRoot={() => null} />
        <Carousel.Slide component={OptionalSlide} />
        <Carousel.Slide>Reef</Carousel.Slide>
      </Carousel>
    );
    const last = screen.getByText('Reef');
    expect(last).toHaveAccessibleName('3 of 3');
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'Remove slide' }));
    });
    expect(last).toHaveAccessibleName('2 of 2');
    expect(screen.getByText('Dune')).toHaveAccessibleName('1 of 2');
  });

  it('uses ordinal names for blank titles and label references', () => {
    render(
      <Carousel attributes={{ slide: { 'aria-labelledby': ' ' } }}>
        <Carousel.Slide title="  ">Dune</Carousel.Slide>
        <Carousel.Slide>Reef</Carousel.Slide>
        <Carousel.Slide aria-label="">Jetty</Carousel.Slide>
      </Carousel>
    );
    expect(screen.getByText('Dune')).toHaveAccessibleName('1 of 3');
    expect(screen.getByText('Reef')).toHaveAccessibleName('2 of 3');
    expect(screen.getByText('Jetty')).toHaveAttribute('aria-label', '');
  });

  it('preserves Styles API names and refs when adding and removing a local label', () => {
    const ref = createRef<HTMLDivElement>();
    const carousel = (label?: string) => (
      <Carousel attributes={{ slide: { ref, 'aria-label': 'From attributes' } }}>
        <Carousel.Slide aria-label={label}>Dune</Carousel.Slide>
      </Carousel>
    );
    const { rerender } = render(carousel());
    const slide = screen.getByRole('group', { name: 'From attributes' });
    expect(ref.current).toBe(slide);
    rerender(carousel('Local'));
    expect(slide).toHaveAccessibleName('Local');
    rerender(carousel());
    expect(slide).toHaveAccessibleName('From attributes');
    rerender(
      <Carousel attributes={{ slide: { ref, 'aria-labelledby': 'stop' } }}>
        <Carousel.Slide>
          <span id="stop">Dune</span>
        </Carousel.Slide>
      </Carousel>
    );
    expect(slide).not.toHaveAttribute('aria-label');
    expect(slide).toHaveAccessibleName('Dune');
    expect(ref.current).toBe(slide);
  });

  it('keeps theme defaults below explicit slide props and above the ordinal', () => {
    render(
      <Carousel>
        <Carousel.Slide>Dune</Carousel.Slide>
        <Carousel.Slide aria-label="Local">Jetty</Carousel.Slide>
      </Carousel>,
      {
        components: {
          CarouselSlide: Carousel.Slide.extend({ defaultProps: { 'aria-label': 'From theme' } }),
        },
      }
    );
    expect(screen.getByRole('group', { name: 'From theme' })).toHaveTextContent('Dune');
    expect(screen.getByRole('group', { name: 'Local' })).toHaveTextContent('Jetty');
  });

  it('renumbers keyed fragments without replacing surviving slides or losing their refs', () => {
    const ref = createRef<HTMLDivElement>();
    const carousel = (names: string[]) => (
      <Carousel>
        {names.map((name) => (
          <Fragment key={name}>
            <Carousel.Slide key="stop" ref={name === 'Jetty' ? ref : undefined}>
              {name}
            </Carousel.Slide>
          </Fragment>
        ))}
      </Carousel>
    );
    const { rerender } = render(carousel(['Dune', 'Jetty', 'Reef']));
    const jetty = screen.getByRole('group', { name: '2 of 3' });
    expect(ref.current).toBe(jetty);
    rerender(carousel(['Jetty', 'Reef', 'Dune']));
    expect(screen.getByRole('group', { name: '1 of 3' })).toBe(jetty);
    rerender(carousel(['Jetty']));
    expect(jetty).toHaveAccessibleName('1 of 1');
    expect(ref.current).toBe(jetty);
    rerender(carousel([]));
    expect(screen.queryByRole('group')).not.toBeInTheDocument();
    expect(ref.current).toBeNull();
    rerender(carousel(['Dune', 'Jetty']));
    expect(ref.current).toHaveAccessibleName('2 of 2');
  });

  it('tracks direct slides from a changing wrapper separately from a nested carousel', async () => {
    const containerRef = createRef<HTMLDivElement>();
    const slideRef = createRef<HTMLDivElement>();
    const Stops = forwardRef<HTMLDivElement>(function Stops(_, ref) {
      const [expanded, setExpanded] = useState(false);
      return (
        <>
          {expanded && <Carousel.Slide>Reef</Carousel.Slide>}
          <Carousel.Slide ref={ref}>
            <button type="button" onClick={() => setExpanded(true)}>
              Add reef
            </button>
          </Carousel.Slide>
        </>
      );
    });

    const { unmount } = render(
      <Carousel
        attributes={{ container: { ref: containerRef } }}
        emblaOptions={{ watchSlides: false }}
      >
        <Stops ref={slideRef} />
        <Carousel.Slide>
          <Carousel aria-label="Inner">
            <Carousel.Slide>Nested</Carousel.Slide>
          </Carousel>
        </Carousel.Slide>
      </Carousel>
    );
    const slide = screen.getByRole('group', { name: '1 of 2' });
    expect(slideRef.current).toBe(slide);
    expect(slide.parentElement).toBe(containerRef.current);
    const add = screen.getByRole('button', { name: 'Add reef' });
    add.focus();
    await act(async () => {
      fireEvent.click(add);
    });
    expect(add).toHaveFocus();
    expect(screen.getByRole('group', { name: '1 of 3' })).toHaveTextContent('Reef');
    expect(screen.getByRole('group', { name: '2 of 3' })).toBe(slide);
    expect(screen.getByRole('group', { name: '3 of 3' })).toContainElement(
      screen.getByRole('region', { name: 'Inner' })
    );
    expect(screen.getByRole('group', { name: '1 of 1' })).toHaveTextContent('Nested');
    unmount();
    expect(slideRef.current).toBeNull();
    expect(containerRef.current).toBeNull();
  });
});
