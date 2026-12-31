import { act, fireEvent, waitFor } from '@testing-library/react';
import { render, screen, tests, userEvent } from '@mantine-tests/core';
import { DirectionProvider } from '../../../core';
import { SliderStylesNames } from '../Slider.context';
import { RangeSlider, RangeSliderProps } from './RangeSlider';

const defaultProps: RangeSliderProps = {
  marks: [{ value: 0, label: 'test-mark' }],
  labelAlwaysOn: true,
  labelTransitionProps: { duration: 0 },
  thumbFromLabel: 'test-label-from',
  thumbToLabel: 'test-label-to',
};

const getInput = (container: HTMLElement, index: 0 | 1) =>
  container.querySelectorAll('input[type="hidden"]')[index];

const expectInputValue = (value: string, container: HTMLElement, index: 0 | 1) =>
  expect(getInput(container, index)).toHaveValue(value);

const getSliders = () => screen.getAllByRole('slider');

describe('@mantine/core/RangeSlider', () => {
  tests.axe([<RangeSlider {...defaultProps} key="1" />]);
  tests.itSupportsSystemProps<RangeSliderProps, SliderStylesNames>({
    component: RangeSlider,
    props: defaultProps,
    varsResolver: true,
    displayName: '@mantine/core/RangeSlider',
    stylesApiName: 'RangeSlider',
    stylesApiSelectors: [
      'root',
      'bar',
      'label',
      'mark',
      'markLabel',
      'markWrapper',
      'thumb',
      'track',
      'trackContainer',
    ],
  });

  it('does not add values to form data when name is not set', () => {
    const { container, rerender } = render(
      <form>
        <RangeSlider value={[20, 80]} />
      </form>
    );
    const getEntries = () => [...new FormData(container.querySelector('form')!).entries()];
    expect(getEntries()).toEqual([]);

    rerender(
      <>
        <form>
          <RangeSlider value={[20, 80]} name="range" />
        </form>
      </>
    );
    expect(getEntries()).toEqual([
      ['range_from', '20'],
      ['range_to', '80'],
    ]);
  });

  it('sets data-orientation attribute on root element', () => {
    const { container, rerender } = render(
      <RangeSlider {...defaultProps} orientation="vertical" />
    );
    expect(container.querySelector('.mantine-RangeSlider-root')).toHaveAttribute(
      'data-orientation',
      'vertical'
    );

    rerender(<RangeSlider {...defaultProps} />);
    expect(container.querySelector('.mantine-RangeSlider-root')).not.toHaveAttribute(
      'data-orientation',
      'vertical'
    );
  });

  it('provides name and value to hidden inputs', () => {
    const { container } = render(<RangeSlider name="test-input" value={[10, 20]} />);
    expectInputValue('10', container, 0);
    expectInputValue('20', container, 1);
    expect(getInput(container, 0)).toHaveAttribute('name', 'test-input_from');
    expect(getInput(container, 1)).toHaveAttribute('name', 'test-input_to');
  });

  it('enforces minRange constraint during keyboard interaction', async () => {
    const { container, rerender } = render(
      <RangeSlider defaultValue={[10, 50]} minRange={20} pushOnOverlap={false} step={10} />
    );
    expectInputValue('10', container, 0);
    expectInputValue('50', container, 1);

    const sliders = getSliders();
    await act(async () => {
      sliders[0].focus();
    });
    await userEvent.keyboard('{ArrowRight}');
    expectInputValue('20', container, 0);

    await userEvent.keyboard('{ArrowRight}');
    expectInputValue('30', container, 0);

    await userEvent.keyboard('{ArrowRight}');
    expectInputValue('30', container, 0);

    rerender(<RangeSlider defaultValue={[10, 50]} minRange={20} pushOnOverlap={false} step={10} />);
    const sliders2 = screen.getAllByRole('slider');
    await act(async () => {
      sliders2[1].focus();
    });
    await userEvent.keyboard('{ArrowLeft}');
    expectInputValue('40', container, 1);

    await userEvent.keyboard('{ArrowLeft}');
    expectInputValue('30', container, 1);

    await userEvent.keyboard('{ArrowLeft}');
    expectInputValue('30', container, 1);
  });

  it('enforces maxRange constraint during keyboard interaction', async () => {
    const { container } = render(
      <RangeSlider defaultValue={[30, 60]} maxRange={40} pushOnOverlap step={10} />
    );
    expectInputValue('30', container, 0);
    expectInputValue('60', container, 1);

    const sliders = getSliders();
    await act(async () => {
      sliders[0].focus();
    });
    await userEvent.keyboard('{ArrowLeft}');
    expectInputValue('20', container, 0);
    expectInputValue('60', container, 1);

    await userEvent.keyboard('{ArrowLeft}');
    expectInputValue('10', container, 0);
    expectInputValue('50', container, 1);
  });

  it('pushes overlapping thumb when pushOnOverlap is true', async () => {
    const { container } = render(<RangeSlider defaultValue={[30, 50]} pushOnOverlap step={10} />);
    expectInputValue('30', container, 0);
    expectInputValue('50', container, 1);

    const sliders = getSliders();
    await act(async () => {
      sliders[0].focus();
    });
    await userEvent.keyboard('{ArrowRight}');
    expectInputValue('40', container, 0);
    expectInputValue('50', container, 1);

    await userEvent.keyboard('{ArrowRight}');
    expectInputValue('50', container, 0);
    expectInputValue('60', container, 1);
  });

  it.each([
    { thumb: 0, key: 'PageUp', from: 70, to: 90, max: 100, expected: [90, 100] },
    { thumb: 1, key: 'PageDown', from: 10, to: 30, max: 100, expected: [0, 10] },
    { thumb: 0, key: 'ArrowRight', from: 0, to: 5, max: 5, expected: [0, 5] },
    { thumb: 1, key: 'ArrowLeft', from: 0, to: 5, max: 5, expected: [0, 5] },
  ])(
    'keeps both thumbs within bounds when pushing with $key',
    async ({ thumb, key, from, to, max, expected }) => {
      const onChangeEnd = jest.fn();
      render(
        <RangeSlider defaultValue={[from, to]} max={max} largeStep={25} onChangeEnd={onChangeEnd} />
      );
      act(() => getSliders()[thumb].focus());
      await userEvent.keyboard(`{${key}}`);
      expect(onChangeEnd).toHaveBeenLastCalledWith(expected);
    }
  );

  it.each([
    { precision: undefined, expected: 99.6 },
    { precision: 0, expected: 99 },
  ])(
    'maintains a fractional minRange at the end with precision=$precision',
    async ({ precision, expected }) => {
      const onChange = jest.fn();
      render(
        <RangeSlider
          defaultValue={[99, 100]}
          minRange={0.4}
          precision={precision}
          onChange={onChange}
        />
      );
      act(() => getSliders()[0].focus());
      await userEvent.keyboard('{ArrowRight}');
      expect(onChange).toHaveBeenLastCalledWith([expected, 100]);
    }
  );

  it('prevents overlap when pushOnOverlap is false', async () => {
    const { container } = render(
      <RangeSlider defaultValue={[30, 50]} pushOnOverlap={false} minRange={10} step={10} />
    );
    expectInputValue('30', container, 0);
    expectInputValue('50', container, 1);

    const sliders = getSliders();
    await act(async () => {
      sliders[0].focus();
    });
    await userEvent.keyboard('{ArrowRight}');
    expectInputValue('40', container, 0);

    await userEvent.keyboard('{ArrowRight}');
    expectInputValue('40', container, 0);
    expectInputValue('50', container, 1);
  });

  it('restricts movement to marks when restrictToMarks is true', async () => {
    const { container } = render(
      <RangeSlider
        defaultValue={[25, 75]}
        marks={[{ value: 0 }, { value: 25 }, { value: 50 }, { value: 75 }, { value: 100 }]}
        restrictToMarks
      />
    );
    expectInputValue('25', container, 0);
    expectInputValue('75', container, 1);

    const sliders = getSliders();
    await act(async () => {
      sliders[0].focus();
    });
    await userEvent.keyboard('{ArrowLeft}');
    expectInputValue('0', container, 0);

    await userEvent.keyboard('{ArrowRight}');
    expectInputValue('25', container, 0);

    await act(async () => {
      sliders[1].focus();
    });
    await userEvent.keyboard('{ArrowRight}');
    expectInputValue('100', container, 1);

    await userEvent.keyboard('{ArrowLeft}');
    expectInputValue('75', container, 1);
  });

  it('moves the focused thumb by largeStep with Shift + Arrow and PageUp/PageDown', async () => {
    const { container } = render(<RangeSlider defaultValue={[20, 80]} largeStep={10} />);
    const sliders = getSliders();
    await act(async () => {
      sliders[0].focus();
    });

    await userEvent.keyboard('{Shift>}{ArrowRight}{/Shift}');
    expectInputValue('30', container, 0);
    expectInputValue('80', container, 1);

    await userEvent.keyboard('{PageDown}');
    expectInputValue('20', container, 0);

    await userEvent.keyboard('{PageUp}');
    expectInputValue('30', container, 0);

    await userEvent.keyboard('{Shift>}{ArrowLeft}{/Shift}');
    expectInputValue('20', container, 0);
  });

  it('uses 10 × step as the default largeStep', async () => {
    const { container } = render(<RangeSlider defaultValue={[0, 90]} step={2} />);
    const sliders = getSliders();
    await act(async () => {
      sliders[0].focus();
    });

    await userEvent.keyboard('{Shift>}{ArrowUp}{/Shift}');
    expectInputValue('20', container, 0);
  });

  it('applies largeStep to the focused thumb and respects the sibling bound', async () => {
    const { container } = render(
      <RangeSlider defaultValue={[40, 50]} minRange={10} largeStep={10} pushOnOverlap={false} />
    );
    const sliders = getSliders();
    await act(async () => {
      sliders[0].focus();
    });

    await userEvent.keyboard('{PageUp}');
    expectInputValue('40', container, 0);
    expectInputValue('50', container, 1);

    await act(async () => {
      sliders[1].focus();
    });
    await userEvent.keyboard('{PageUp}');
    expectInputValue('60', container, 1);
  });

  it('ignores largeStep and stays mark-to-mark when restrictToMarks is set', async () => {
    const { container } = render(
      <RangeSlider
        defaultValue={[0, 100]}
        marks={[{ value: 0 }, { value: 25 }, { value: 50 }, { value: 75 }, { value: 100 }]}
        restrictToMarks
        largeStep={10}
      />
    );
    const sliders = getSliders();
    await act(async () => {
      sliders[0].focus();
    });

    await userEvent.keyboard('{Shift>}{ArrowRight}{/Shift}');
    expectInputValue('25', container, 0);

    await userEvent.keyboard('{PageUp}');
    expectInputValue('50', container, 0);

    await userEvent.keyboard('{PageDown}');
    expectInputValue('25', container, 0);
  });

  it('calls onChangeEnd with the final value after largeStep', async () => {
    const spy = jest.fn();
    render(<RangeSlider defaultValue={[20, 80]} largeStep={10} onChangeEnd={spy} />);
    const sliders = getSliders();
    await act(async () => {
      sliders[0].focus();
    });

    await userEvent.keyboard('{Shift>}{ArrowUp}{/Shift}');
    expect(spy).toHaveBeenLastCalledWith([30, 80]);
  });

  it.each([
    [0.04, 0.1, 0.14],
    [1e-7, 1e-5, 0.0000101],
  ])(
    'preserves precision when moving both thumbs to domain boundaries starting at %s',
    async (min, step, first) => {
      const spy = jest.fn();
      render(
        <RangeSlider
          domain={[min, 1.05]}
          step={step}
          minRange={0}
          defaultValue={[first, 1.05 - step]}
          onChange={spy}
        />
      );
      act(() => getSliders()[0].focus());
      await userEvent.keyboard('{ArrowLeft}');
      act(() => getSliders()[1].focus());
      await userEvent.keyboard('{ArrowRight}');
      expect(spy).toHaveBeenLastCalledWith([min, 1.05]);
    }
  );

  it('allows a step exactly to maxRange with a fractional upper bound', async () => {
    const onChange = jest.fn();
    render(
      <RangeSlider
        max={4 / 3}
        defaultValue={[0, 1.1]}
        step={0.1}
        minRange={0}
        maxRange={1.2}
        pushOnOverlap={false}
        onChange={onChange}
      />
    );
    act(() => getSliders()[1].focus());
    await userEvent.keyboard('{ArrowRight}');
    expect(onChange).toHaveBeenLastCalledWith([0, 1.2]);
  });

  it('domain prop restricts keyboard navigation', async () => {
    const { container } = render(
      <RangeSlider defaultValue={[40, 60]} min={0} max={100} domain={[30, 70]} step={10} />
    );
    expectInputValue('40', container, 0);
    expectInputValue('60', container, 1);

    const sliders = getSliders();
    await act(async () => {
      sliders[0].focus();
    });
    await userEvent.keyboard('{ArrowLeft}');
    expectInputValue('30', container, 0);

    await userEvent.keyboard('{ArrowLeft}');
    expectInputValue('30', container, 0);

    await act(async () => {
      sliders[1].focus();
    });
    await userEvent.keyboard('{ArrowRight}');
    expectInputValue('70', container, 1);

    await userEvent.keyboard('{ArrowRight}');
    expectInputValue('70', container, 1);
  });

  it('does not push the other thumb outside of domain', async () => {
    const { container } = render(
      <RangeSlider
        defaultValue={[50, 60]}
        domain={[30, 70]}
        minRange={10}
        step={10}
        pushOnOverlap
      />
    );

    const sliders = getSliders();
    await act(async () => {
      sliders[0].focus();
    });
    await userEvent.keyboard('{ArrowRight}');
    expectInputValue('60', container, 0);
    expectInputValue('70', container, 1);

    await userEvent.keyboard('{ArrowRight}');
    expectInputValue('60', container, 0);
    expectInputValue('70', container, 1);

    await act(async () => {
      sliders[1].focus();
    });
    await userEvent.keyboard('{ArrowLeft}');
    await userEvent.keyboard('{ArrowLeft}');
    await userEvent.keyboard('{ArrowLeft}');
    await userEvent.keyboard('{ArrowLeft}');
    expectInputValue('30', container, 0);
    expectInputValue('40', container, 1);
  });

  it('does not push the other thumb outside of min and max when domain is wider', async () => {
    const { container } = render(
      <RangeSlider
        defaultValue={[70, 80]}
        min={10}
        max={90}
        domain={[0, 100]}
        minRange={10}
        step={10}
        pushOnOverlap
      />
    );

    const sliders = getSliders();
    await act(async () => {
      sliders[0].focus();
    });
    await userEvent.keyboard('{ArrowRight}');
    await userEvent.keyboard('{ArrowRight}');
    expectInputValue('80', container, 0);
    expectInputValue('90', container, 1);
  });

  it.each<['horizontal' | 'vertical', 'ltr' | 'rtl', RangeSliderProps, number, [number, number]]>([
    ['horizontal', 'ltr', { defaultValue: [20, 40], min: 10, max: 90 }, 28, [28, 40]],
    ['vertical', 'rtl', { defaultValue: [20, 40], min: 10, max: 90 }, 72, [28, 40]],
    ['horizontal', 'rtl', { defaultValue: [20, 60], min: 10, max: 70 }, 45, [20, 55]],
    ['horizontal', 'rtl', { defaultValue: [0, 0], minRange: 0, pushOnOverlap: false }, 60, [0, 40]],
  ])(
    'moves the nearest thumb on a %s track in %s with %j',
    async (orientation, dir, props, position, expected) => {
      const onChange = jest.fn();
      const { container } = render(
        <DirectionProvider initialDirection={dir} detectDirection={false}>
          <RangeSlider {...props} domain={[0, 100]} orientation={orientation} onChange={onChange} />
        </DirectionProvider>
      );
      const track = container.querySelector('.mantine-RangeSlider-trackContainer')!;
      jest.spyOn(track, 'getBoundingClientRect').mockReturnValue(new DOMRect(0, 0, 100, 100));

      fireEvent.mouseDown(track, { clientX: position, clientY: position });
      await waitFor(() => expect(onChange).toHaveBeenCalled());
      fireEvent.mouseUp(document);

      expect(onChange).toHaveBeenLastCalledWith(expected);
    }
  );

  it('selects the upper thumb before snapping an RTL drag to the step', async () => {
    const onChange = jest.fn();
    const { container } = render(
      <DirectionProvider initialDirection="rtl" detectDirection={false}>
        <RangeSlider
          defaultValue={[0, 0]}
          minRange={0}
          pushOnOverlap={false}
          step={10}
          onChange={onChange}
        />
      </DirectionProvider>
    );
    const track = container.querySelector('.mantine-RangeSlider-trackContainer')!;
    jest.spyOn(track, 'getBoundingClientRect').mockReturnValue(new DOMRect(10, 0, 500, 10));

    fireEvent.mouseDown(track, { clientX: 490, clientY: 5 });
    fireEvent.mouseMove(document, { clientX: 310, clientY: 5 });
    await waitFor(() => expect(onChange).toHaveBeenCalled());
    fireEvent.mouseUp(document);

    expect(onChange).toHaveBeenLastCalledWith([0, 40]);
  });

  it.each<[number, [number, number]]>([
    [0, [20, 30]],
    [100, [70, 80]],
  ])('keeps pushed values within min and max when clicking at %s', async (clientX, expected) => {
    const onChange = jest.fn();
    const { container } = render(
      <RangeSlider
        defaultValue={[50, 60]}
        min={20}
        max={80}
        domain={[0, 100]}
        minRange={10}
        maxRange={10}
        step={10}
        pushOnOverlap
        onChange={onChange}
      />
    );
    const track = container.querySelector('.mantine-RangeSlider-trackContainer')!;
    jest.spyOn(track, 'getBoundingClientRect').mockReturnValue({
      x: 0,
      y: 0,
      left: 0,
      top: 0,
      right: 100,
      bottom: 10,
      width: 100,
      height: 10,
      toJSON: () => ({}),
    });

    fireEvent.mouseDown(track, { clientX, clientY: 5 });
    await waitFor(() => expect(onChange).toHaveBeenCalled());
    fireEvent.mouseUp(document);

    expect(onChange).toHaveBeenLastCalledWith(expected);
    expectInputValue(String(expected[0]), container, 0);
    expectInputValue(String(expected[1]), container, 1);
  });

  it('renders marks with labels', () => {
    render(
      <RangeSlider
        defaultValue={[20, 80]}
        marks={[
          { value: 0, label: 'Start' },
          { value: 50, label: 'Middle' },
          { value: 100, label: 'End' },
        ]}
      />
    );
    expect(screen.getByText('Start')).toBeInTheDocument();
    expect(screen.getByText('Middle')).toBeInTheDocument();
    expect(screen.getByText('End')).toBeInTheDocument();
  });

  it('sets aria-disabled when disabled', () => {
    render(<RangeSlider defaultValue={[20, 80]} disabled />);
    const sliders = getSliders();
    expect(sliders[0]).toHaveAttribute('aria-disabled', 'true');
    expect(sliders[1]).toHaveAttribute('aria-disabled', 'true');
  });

  it('sets aria-orientation', () => {
    const { rerender } = render(<RangeSlider defaultValue={[20, 80]} />);
    let sliders = getSliders();
    expect(sliders[0]).toHaveAttribute('aria-orientation', 'horizontal');
    expect(sliders[1]).toHaveAttribute('aria-orientation', 'horizontal');

    rerender(<RangeSlider defaultValue={[20, 80]} orientation="vertical" />);
    sliders = getSliders();
    expect(sliders[0]).toHaveAttribute('aria-orientation', 'vertical');
    expect(sliders[1]).toHaveAttribute('aria-orientation', 'vertical');
  });

  it('has correct aria-labels for thumbs', () => {
    render(
      <RangeSlider defaultValue={[20, 80]} thumbFromLabel="From slider" thumbToLabel="To slider" />
    );
    expect(screen.getByLabelText('From slider')).toBeInTheDocument();
    expect(screen.getByLabelText('To slider')).toBeInTheDocument();
  });

  it('does not set aria-valuetext when thumbValueText is not provided', () => {
    render(<RangeSlider defaultValue={[20, 80]} />);
    const sliders = getSliders();
    expect(sliders[0]).not.toHaveAttribute('aria-valuetext');
    expect(sliders[1]).not.toHaveAttribute('aria-valuetext');
  });

  it('sets aria-valuetext for both thumbs from a string', () => {
    render(<RangeSlider defaultValue={[20, 80]} thumbValueText="custom" />);
    const sliders = getSliders();
    expect(sliders[0]).toHaveAttribute('aria-valuetext', 'custom');
    expect(sliders[1]).toHaveAttribute('aria-valuetext', 'custom');
  });

  it('sets aria-valuetext for both thumbs from callback', () => {
    render(
      <RangeSlider
        defaultValue={[20, 80]}
        scale={(value) => value * 10}
        thumbValueText={(value) => `${value}%`}
      />
    );

    const sliders = getSliders();
    expect(sliders[0]).toHaveAttribute('aria-valuetext', '200%');
    expect(sliders[1]).toHaveAttribute('aria-valuetext', '800%');
  });

  it('passes thumbProps to each thumb element', () => {
    render(
      <RangeSlider
        defaultValue={[20, 80]}
        thumbProps={(index) => ({ 'aria-describedby': `help-${index}`, id: `thumb-${index}` })}
      />
    );

    const sliders = getSliders();
    expect(sliders[0]).toHaveAttribute('aria-describedby', 'help-0');
    expect(sliders[0]).toHaveAttribute('id', 'thumb-0');
    expect(sliders[1]).toHaveAttribute('aria-describedby', 'help-1');
    expect(sliders[1]).toHaveAttribute('id', 'thumb-1');
  });
});
