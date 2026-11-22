import { act, fireEvent } from '@testing-library/react';
import { render, screen, tests, userEvent } from '@mantine-tests/core';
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
  it('keeps the minRange when dragging beyond max on a wider track', () => {
    jest.useFakeTimers();
    try {
      const { container } = render(
        <RangeSlider
          defaultValue={[40, 80]}
          domain={[0, 200]}
          min={0}
          max={100}
          minRange={20}
          maxRange={60}
        />
      );
      const track = container.querySelector('.mantine-RangeSlider-trackContainer')!;
      jest.spyOn(track, 'getBoundingClientRect').mockReturnValue(new DOMRect(0, 0, 200, 40));
      fireEvent.mouseDown(track, { clientX: 150, clientY: 20 });
      act(() => {
        jest.advanceTimersByTime(20);
      });
      fireEvent.mouseUp(document);
      expectInputValue('40', container, 0);
      expectInputValue('100', container, 1);
    } finally {
      jest.useRealTimers();
    }
  });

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

  it('keeps decimal step precision when largeStep is omitted', async () => {
    const { container } = render(<RangeSlider defaultValue={[0.46, 80]} step={0.23} />);
    await act(async () => {
      getSliders()[0].focus();
    });
    await userEvent.keyboard('{ArrowRight}');
    expectInputValue('0.69', container, 0);
  });

  it.each([
    [undefined, '1.25'],
    [1, '1.3'],
  ] as const)('respects fractional largeStep with precision %s', async (precision, expected) => {
    const { container } = render(
      <RangeSlider defaultValue={[1, 80]} step={1} largeStep={0.25} precision={precision} />
    );
    await act(async () => {
      getSliders()[0].focus();
    });
    await userEvent.keyboard('{PageUp}');
    expectInputValue(expected, container, 0);
  });

  it.each([
    [5, 15, 1, '{PageDown}', 0, 10],
    [85, 95, 0, '{Shift>}{ArrowRight}{/Shift}', 90, 100],
  ] as const)(
    'preserves a fixed range when pushing [%s, %s] to an edge',
    async (from, to, index, key, nextFrom, nextTo) => {
      const onChange = jest.fn();
      const onChangeEnd = jest.fn();
      const { container } = render(
        <RangeSlider
          defaultValue={[from, to]}
          minRange={10}
          maxRange={10}
          onChange={onChange}
          onChangeEnd={onChangeEnd}
        />
      );
      await act(async () => {
        getSliders()[index].focus();
      });
      await userEvent.keyboard(key);
      expectInputValue(String(nextFrom), container, 0);
      expectInputValue(String(nextTo), container, 1);
      expect(onChange).toHaveBeenLastCalledWith([nextFrom, nextTo]);
      expect(onChangeEnd).toHaveBeenLastCalledWith([nextFrom, nextTo]);
    }
  );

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

  it.each([
    [1, '{PageUp}', undefined, -0.075, 0.125],
    [0, '{PageDown}', undefined, -0.125, 0.075],
    [1, '{PageUp}', 1, -0.075, 0.125],
    [0, '{PageDown}', 1, -0.125, 0.075],
  ] as const)(
    'preserves fractional bounds and the other thumb on thumb %s with %s and precision %s',
    async (index, key, precision, from, to) => {
      const onChangeEnd = jest.fn();
      const { container } = render(
        <RangeSlider
          min={-0.125}
          max={0.125}
          defaultValue={[-0.075, 0.075]}
          minRange={0}
          step={0.01}
          largeStep={1}
          precision={precision}
          onChangeEnd={onChangeEnd}
        />
      );
      await act(async () => {
        getSliders()[index].focus();
      });
      await userEvent.keyboard(key);
      expectInputValue(String(from), container, 0);
      expectInputValue(String(to), container, 1);
      expect(onChangeEnd).toHaveBeenLastCalledWith([from, to]);
    }
  );

  it('preserves a fractional fixed range when a large step pushes the other thumb to a domain edge', async () => {
    const { container } = render(
      <RangeSlider
        min={0}
        max={1}
        domain={[0.125, 0.875]}
        defaultValue={[0.375, 0.5]}
        minRange={0.125}
        maxRange={0.125}
        largeStep={1}
        precision={1}
      />
    );
    await act(async () => {
      getSliders()[0].focus();
    });
    await userEvent.keyboard('{PageUp}');
    expectInputValue('0.75', container, 0);
    expectInputValue('0.875', container, 1);
    await act(async () => {
      getSliders()[1].focus();
    });
    await userEvent.keyboard('{PageDown}');
    expectInputValue('0.125', container, 0);
    expectInputValue('0.25', container, 1);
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

  it.each([
    [1, '{PageDown}', true, [0.7, 1], [0.6, 0.9]],
    [0, '{PageUp}', true, [0.6, 0.9], [0.7, 1]],
    [0, '{PageDown}', true, [0.7, 1], [0.6, 0.9]],
    [1, '{PageUp}', true, [0.6, 0.9], [0.7, 1]],
    [0, '{PageDown}', false, [0.7, 0.9], [0.6, 0.9]],
    [1, '{PageUp}', false, [0.6, 0.8], [0.6, 0.9]],
  ] as const)(
    'preserves decimal range limits on thumb %i with %s and pushOnOverlap=%s',
    async (thumb, key, pushOnOverlap, initial, expected) => {
      const onChange = jest.fn();
      const onChangeEnd = jest.fn();
      const { container } = render(
        <RangeSlider
          defaultValue={[...initial]}
          min={0}
          max={1}
          minRange={pushOnOverlap ? 0.3 : 0.1}
          maxRange={0.3}
          pushOnOverlap={pushOnOverlap}
          step={0.01}
          largeStep={0.1}
          onChange={onChange}
          onChangeEnd={onChangeEnd}
        />
      );
      await act(async () => getSliders()[thumb].focus());
      await userEvent.keyboard(key);
      expectInputValue(String(expected[0]), container, 0);
      expectInputValue(String(expected[1]), container, 1);
      expect(onChange).toHaveBeenLastCalledWith(expected);
      expect(onChangeEnd).toHaveBeenLastCalledWith(expected);
    }
  );

  it.each([10, 0.25])(
    'steps through exact fractional marks regardless of largeStep=%s',
    async (largeStep) => {
      const onChange = jest.fn();
      const onChangeEnd = jest.fn();
      const { container } = render(
        <RangeSlider
          defaultValue={[0, 100]}
          marks={[0, 25.25, 25.4, 100].map((value) => ({ value }))}
          restrictToMarks
          largeStep={largeStep}
          labelAlwaysOn
          onChange={onChange}
          onChangeEnd={onChangeEnd}
        />
      );
      await act(async () => getSliders()[0].focus());
      for (const value of [25.25, 25.4]) {
        await userEvent.keyboard('{PageUp}');
        expectInputValue(String(value), container, 0);
        expectInputValue('100', container, 1);
        expect(screen.getByText(String(value))).toBeInTheDocument();
        expect(onChange).toHaveBeenLastCalledWith([value, 100]);
        expect(onChangeEnd).toHaveBeenLastCalledWith([value, 100]);
      }
    }
  );

  it('moves the nearest thumb to the nearest fractional mark using the pointer', () => {
    jest.useFakeTimers();
    try {
      const onChange = jest.fn();
      const onChangeEnd = jest.fn();
      const { container } = render(
        <RangeSlider
          defaultValue={[25.2, 25.4]}
          marks={[0, 25.2, 25.3, 25.4, 100].map((value) => ({ value }))}
          restrictToMarks
          onChange={onChange}
          onChangeEnd={onChangeEnd}
        />
      );
      const track = container.querySelector('.mantine-RangeSlider-trackContainer')!;
      jest.spyOn(track, 'getBoundingClientRect').mockReturnValue(new DOMRect(0, 0, 10000, 40));
      fireEvent.mouseDown(track, { clientX: 2533, clientY: 20 });
      act(() => {
        jest.advanceTimersByTime(20);
      });
      fireEvent.mouseUp(document);
      act(() => {
        jest.advanceTimersByTime(1);
      });
      expectInputValue('25.2', container, 0);
      expectInputValue('25.3', container, 1);
      expect(onChange).toHaveBeenLastCalledWith([25.2, 25.3]);
      expect(onChangeEnd).toHaveBeenLastCalledWith([25.2, 25.3]);
    } finally {
      jest.useRealTimers();
    }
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
