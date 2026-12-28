import { act, fireEvent } from '@testing-library/react';
import { render, screen, userEvent } from '@mantine-tests/core';
import { Carousel } from './Carousel';

const mockEmbla = {
  selected: 0,
  listeners: new Set<() => void>(),
  scrollSnapList: jest.fn(() => [0, 1, 2, 3]),
  selectedScrollSnap: () => mockEmbla.selected,
  scrollTo: (index: number) => {
    mockEmbla.selected = index;
    mockEmbla.listeners.forEach((listener) => listener());
  },
  scrollNext: () => mockEmbla.scrollTo(Math.min(mockEmbla.selected + 1, 3)),
  scrollPrev: () => mockEmbla.scrollTo(Math.max(mockEmbla.selected - 1, 0)),
  canScrollNext: () => mockEmbla.selected < 3,
  canScrollPrev: () => mockEmbla.selected > 0,
  on: (_event: string, listener: () => void) => mockEmbla.listeners.add(listener),
  off: (_event: string, listener: () => void) => mockEmbla.listeners.delete(listener),
  reInit: jest.fn(),
};

jest.mock('embla-carousel-react', () => ({
  __esModule: true,
  default: () => [() => {}, mockEmbla],
}));

function renderCarousel(props: Record<string, any> = {}) {
  return render(
    <Carousel withIndicators {...props}>
      <Carousel.Slide>1</Carousel.Slide>
      <Carousel.Slide>2</Carousel.Slide>
      <Carousel.Slide>3</Carousel.Slide>
      <Carousel.Slide>4</Carousel.Slide>
    </Carousel>
  );
}

function getIndicators() {
  return Array.from(screen.getByRole('group', { name: 'Slides' }).querySelectorAll('button'));
}

function expectCurrent(index: number) {
  const current = getIndicators().map((indicator) => indicator.getAttribute('aria-current'));
  expect(current).toStrictEqual(current.map((_, i) => (i === index ? 'true' : null)));
}

describe('@mantine/carousel/Carousel/navigation', () => {
  beforeEach(() => {
    mockEmbla.selected = 0;
    mockEmbla.listeners.clear();
    mockEmbla.scrollSnapList.mockReturnValue([0, 1, 2, 3]);
    mockEmbla.reInit.mockReset();
  });

  it('renders an indicator button for each slide, all reachable with Tab', () => {
    renderCarousel();
    const indicators = getIndicators();
    expect(indicators).toHaveLength(4);
    indicators.forEach((indicator) => expect(indicator).not.toHaveAttribute('tabindex', '-1'));
    expectCurrent(0);
  });

  it('numbers physical slides independently of the selected scroll snap', () => {
    mockEmbla.scrollSnapList.mockReturnValue([0, 1]);
    renderCarousel({ slideSize: '50%', emblaOptions: { slidesToScroll: 2 } });
    const last = screen.getByRole('group', { name: '4 of 4' });
    expect(last).toHaveTextContent('4');
    expect(getIndicators()).toHaveLength(2);

    const first = getIndicators()[0];
    first.focus();
    fireEvent.keyDown(first, { key: 'ArrowRight' });
    expectCurrent(1);
    expect(getIndicators()[1]).toHaveFocus();
    expect(screen.getByRole('status')).toHaveTextContent('Slide 2 of 2');
    expect(last).toHaveAccessibleName('4 of 4');
    expect(screen.getByRole('group', { name: '1 of 4' })).toHaveTextContent('1');
  });

  it('selects slide when indicator is clicked and calls onSlideChange', async () => {
    const onSlideChange = jest.fn();
    renderCarousel({ onSlideChange });
    await userEvent.click(screen.getByRole('button', { name: 'Go to slide 3' }));
    expectCurrent(2);
    expect(onSlideChange).toHaveBeenLastCalledWith(2);
    expect(screen.getByRole('status')).toHaveTextContent('Slide 3 of 4');
  });

  it('changes slide with arrow keys on the root element', () => {
    const onSlideChange = jest.fn();
    renderCarousel({ onSlideChange });
    const root = screen.getByRole('region');

    act(() => {
      fireEvent.keyDown(root, { key: 'ArrowRight' });
    });
    expectCurrent(1);
    expect(onSlideChange).toHaveBeenLastCalledWith(1);

    act(() => {
      fireEvent.keyDown(root, { key: 'End' });
    });
    expectCurrent(3);

    act(() => {
      fireEvent.keyDown(root, { key: 'ArrowLeft' });
    });
    expectCurrent(2);

    act(() => {
      fireEvent.keyDown(root, { key: 'Home' });
    });
    expectCurrent(0);
  });

  it('does not change slide with keyboard when withKeyboardEvents is false', () => {
    renderCarousel({ withKeyboardEvents: false });
    act(() => {
      fireEvent.keyDown(screen.getByRole('region'), { key: 'ArrowRight' });
    });
    expectCurrent(0);
  });

  it('leaves editing keys to nested controls and keeps shortcuts on ordinary slide buttons', () => {
    const onKeyDown = jest.fn();
    const onSlideChange = jest.fn();
    render(
      <Carousel onKeyDown={onKeyDown} onSlideChange={onSlideChange}>
        <Carousel.Slide>
          <input aria-label="Note" defaultValue="ab" />
          <textarea aria-label="Description" />
          <input type="range" aria-label="Volume" />
          <select aria-label="Route">
            <option>Dune</option>
          </select>
          <div contentEditable suppressContentEditableWarning>
            <span>Draft</span>
          </div>
          <button type="button">Details</button>
        </Carousel.Slide>
        <Carousel.Slide>2</Carousel.Slide>
      </Carousel>
    );

    const note = screen.getByLabelText('Note');
    note.focus();
    expect(fireEvent.keyDown(note, { key: 'ArrowLeft', shiftKey: true })).toBe(true);
    expect(fireEvent.keyDown(note, { key: 'ArrowRight', shiftKey: true })).toBe(true);
    expect(note).toHaveFocus();
    expect(onKeyDown).toHaveBeenCalledTimes(2);

    const draft = screen.getByText('Draft');
    Object.defineProperty(draft, 'isContentEditable', { value: true });
    for (const target of [
      note,
      screen.getByLabelText('Description'),
      screen.getByLabelText('Volume'),
      screen.getByLabelText('Route'),
      draft,
    ]) {
      for (const key of ['ArrowLeft', 'ArrowRight', 'Home', 'End']) {
        expect(fireEvent.keyDown(target, { key })).toBe(true);
      }
    }
    expect(onSlideChange).not.toHaveBeenCalled();

    fireEvent.keyDown(screen.getByRole('button', { name: 'Details' }), { key: 'ArrowRight' });
    expect(onSlideChange).toHaveBeenCalledWith(1);
  });

  it('uses the focused indicator without first advancing from the selected slide', () => {
    const onSlideChange = jest.fn();
    const onNextSlide = jest.fn();
    renderCarousel({ onSlideChange, onNextSlide });
    const indicators = getIndicators();
    fireEvent.click(indicators[1]);
    onSlideChange.mockClear();

    indicators[0].focus();
    fireEvent.keyDown(indicators[0], { key: 'ArrowRight' });
    expect(indicators[1]).toHaveFocus();
    expectCurrent(1);
    expect(onSlideChange).not.toHaveBeenCalled();
    expect(onNextSlide).not.toHaveBeenCalled();
  });

  it.each([0, 1])(
    'retains indicator focus when two pages shrink to one from picker %i',
    (index) => {
      function carousel(count: number) {
        return (
          <Carousel withIndicators slideSize="50%" emblaOptions={{ slidesToScroll: 2 }}>
            {Array.from({ length: count }, (_, index) => (
              <Carousel.Slide key={index}>{index}</Carousel.Slide>
            ))}
          </Carousel>
        );
      }

      mockEmbla.scrollSnapList.mockReturnValue([0, 1]);
      mockEmbla.selected = 1;
      const { rerender } = render(carousel(4));
      expect(screen.getByRole('status')).toHaveTextContent('Slide 2 of 2');
      getIndicators()[index].focus();

      mockEmbla.reInit.mockImplementationOnce(() => {
        mockEmbla.scrollSnapList.mockReturnValue([0]);
        mockEmbla.selected = 0;
      });
      rerender(carousel(2));
      expect(screen.getByRole('status')).toHaveTextContent('Slide 1 of 1');
      expectCurrent(0);
      expect(getIndicators()[0]).toHaveFocus();
    }
  );

  it('does not move focus from the control that reduced the number of slides', () => {
    function carousel(count: number) {
      return (
        <>
          <button type="button">Update</button>
          <Carousel withIndicators>
            {Array.from({ length: count }, (_, index) => (
              <Carousel.Slide key={index}>{index}</Carousel.Slide>
            ))}
          </Carousel>
        </>
      );
    }

    const { rerender } = render(carousel(4));
    getIndicators()[3].focus();
    const update = screen.getByRole('button', { name: 'Update' });
    update.focus();
    mockEmbla.scrollSnapList.mockReturnValue([0, 1]);
    rerender(carousel(2));
    expect(getIndicators()).toHaveLength(2);
    expect(update).toHaveFocus();
  });

  it('moves focus and selection between indicators with arrow keys', async () => {
    renderCarousel({ withKeyboardEvents: false });
    const indicators = getIndicators();
    indicators[0].focus();

    await userEvent.keyboard('{ArrowRight}');
    expect(getIndicators()[1]).toHaveFocus();
    expectCurrent(1);

    await userEvent.keyboard('{ArrowLeft}');
    await userEvent.keyboard('{ArrowLeft}');
    expect(getIndicators()[3]).toHaveFocus();
    expectCurrent(3);
  });
});
