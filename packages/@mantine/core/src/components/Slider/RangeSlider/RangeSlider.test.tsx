import { useState } from 'react';
import { act, fireEvent, waitFor } from '@testing-library/react';
import { FormMode, useForm, UseFormReturnType } from '@mantine/form';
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

  it('sets data-variant attribute on the root element and resolves thumb size', () => {
    const { container } = render(<RangeSlider variant="white" size="lg" />);
    const root = container.querySelector('.mantine-RangeSlider-root');
    expect(root).toHaveAttribute('data-variant', 'white');
    expect(root).toHaveStyle({ '--slider-thumb-size': 'var(--slider-thumb-size-lg)' });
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
    const { container, unmount } = render(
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

    unmount();
    const { container: container2 } = render(
      <RangeSlider defaultValue={[10, 50]} minRange={20} pushOnOverlap={false} step={10} />
    );
    const sliders2 = screen.getAllByRole('slider');
    await act(async () => {
      sliders2[1].focus();
    });
    await userEvent.keyboard('{ArrowLeft}');
    expectInputValue('40', container2, 1);

    await userEvent.keyboard('{ArrowLeft}');
    expectInputValue('30', container2, 1);

    await userEvent.keyboard('{ArrowLeft}');
    expectInputValue('30', container2, 1);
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

  it('keeps decimal step precision when largeStep is omitted', async () => {
    const { container } = render(<RangeSlider defaultValue={[0.46, 80]} step={0.23} />);
    await act(async () => {
      getSliders()[0].focus();
    });
    await userEvent.keyboard('{ArrowRight}');
    expectInputValue('0.69', container, 0);
  });

  it('uses step precision for ordinary arrows and drags even with a fractional largeStep', () => {
    jest.useFakeTimers();
    try {
      const onChange = jest.fn();
      const onChangeEnd = jest.fn();
      const { container } = render(
        <RangeSlider
          max={6}
          defaultValue={[0.25, 4.25]}
          minRange={0}
          largeStep={2.25}
          labelAlwaysOn
          onChange={onChange}
          onChangeEnd={onChangeEnd}
        />
      );
      const [from, to] = getSliders();
      fireEvent.keyDown(from, { key: 'ArrowUp' });
      fireEvent.keyDown(to, { key: 'ArrowUp' });
      const track = container.querySelector('.mantine-RangeSlider-trackContainer')!;
      jest.spyOn(track, 'getBoundingClientRect').mockReturnValue(new DOMRect(0, 0, 120, 20));
      fireEvent.mouseDown(track, { clientX: 40, clientY: 10 });
      act(() => jest.advanceTimersByTime(20));
      fireEvent.mouseUp(document);
      act(() => jest.advanceTimersByTime(1));
      expect(onChange.mock.calls).toEqual([[[1, 4]], [[1, 5]], [[2, 5]]]);
      expect(onChangeEnd.mock.calls).toEqual(onChange.mock.calls);
      expectInputValue('2', container, 0);
      expectInputValue('5', container, 1);
      expect([from.textContent, to.textContent]).toEqual(['2', '5']);
    } finally {
      jest.useRealTimers();
    }
  });

  it('does not change scaled labels just because a keyboard increment is configured', () => {
    const view = (largeStep?: number) => (
      <RangeSlider
        defaultValue={[15, 35]}
        scale={(v) => v / 10}
        labelAlwaysOn
        largeStep={largeStep}
      />
    );
    const { rerender } = render(view());
    const labels = getSliders().map((thumb) => thumb.textContent);
    rerender(view(2.25));
    expect(getSliders().map((thumb) => thumb.textContent)).toEqual(labels);
  });

  it('keeps a fractional keyboard offset on both thumbs when a fixed range pushes the sibling', () => {
    const onChange = jest.fn();
    const onChangeEnd = jest.fn();
    const { container } = render(
      <RangeSlider
        defaultValue={[1, 3]}
        minRange={2}
        maxRange={2}
        largeStep={0.25}
        labelAlwaysOn
        onChange={onChange}
        onChangeEnd={onChangeEnd}
      />
    );
    const [from, to] = getSliders();
    fireEvent.keyDown(from, { key: 'PageUp' });
    fireEvent.keyDown(to, { key: 'ArrowUp' });
    fireEvent.keyDown(from, { key: 'ArrowDown' });
    expect(onChange.mock.calls).toEqual([[[1.25, 3.25]], [[2.25, 4.25]], [[1.25, 3.25]]]);
    expect(onChangeEnd.mock.calls).toEqual(onChange.mock.calls);
    expect([from.textContent, to.textContent]).toEqual(['1.25', '3.25']);
    expectInputValue('1.25', container, 0);
    expectInputValue('3.25', container, 1);
  });

  it('keeps an untouched keyboard fraction without granting extra precision to a replacement value', () => {
    const onChangeEnd = jest.fn();
    const view = (value: [number, number]) => (
      <RangeSlider value={value} minRange={0} largeStep={0.25} onChangeEnd={onChangeEnd} />
    );
    const { rerender } = render(view([1, 5]));
    fireEvent.keyDown(getSliders()[0], { key: 'PageUp' });
    rerender(view([1.25, 5]));
    fireEvent.keyDown(getSliders()[1], { key: 'ArrowDown' });
    expect(onChangeEnd).toHaveBeenLastCalledWith([1.25, 4]);
    rerender(view([2, 4]));
    rerender(view([1.25, 4]));
    fireEvent.keyDown(getSliders()[0], { key: 'ArrowUp' });
    expect(onChangeEnd).toHaveBeenLastCalledWith([2, 4]);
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
    [1, '{PageUp}', undefined, -0.075, 0.125, '0.125'],
    [0, '{PageDown}', undefined, -0.125, 0.075, '-0.125'],
    [1, '{PageUp}', 1, -0.075, 0.125, '0.1'],
    [0, '{PageDown}', 1, -0.125, 0.075, '-0.1'],
  ] as const)(
    'preserves fractional bounds and the other thumb on thumb %s with %s and precision %s',
    async (index, key, precision, from, to, label) => {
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
          labelAlwaysOn
          onChangeEnd={onChangeEnd}
        />
      );
      await act(async () => {
        getSliders()[index].focus();
      });
      await userEvent.keyboard(key);
      expectInputValue(String(from), container, 0);
      expectInputValue(String(to), container, 1);
      expect(getSliders()[index].textContent).toBe(label);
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

  it('allows a step exactly to minRange with a fractional upper bound', async () => {
    const onChange = jest.fn();
    render(
      <RangeSlider
        max={4 / 3}
        defaultValue={[1.1, 1.3]}
        step={0.1}
        minRange={0.1}
        pushOnOverlap={false}
        onChange={onChange}
      />
    );
    act(() => getSliders()[0].focus());
    await userEvent.keyboard('{ArrowRight}');
    expect(onChange).toHaveBeenLastCalledWith([1.2, 1.3]);
  });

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

  it('keeps the upper thumb in place when it reaches minRange with pushOnOverlap={false}', async () => {
    const { container } = render(
      <RangeSlider defaultValue={[30, 50]} pushOnOverlap={false} minRange={10} step={10} />
    );

    await act(async () => {
      getSliders()[1].focus();
    });
    await userEvent.keyboard('{ArrowLeft}');
    expectInputValue('30', container, 0);
    expectInputValue('40', container, 1);

    await userEvent.keyboard('{ArrowLeft}');
    expectInputValue('30', container, 0);
    expectInputValue('40', container, 1);
  });

  it('allows moving the lower thumb when max - minRange equals 0', async () => {
    const { container } = render(
      <RangeSlider min={-10} max={10} minRange={10} defaultValue={[-10, 10]} step={1} />
    );

    await act(async () => {
      getSliders()[0].focus();
    });
    await userEvent.keyboard('{ArrowRight}');
    expectInputValue('-9', container, 0);
    expectInputValue('10', container, 1);
  });

  it('moves focused thumb with Home and End keys within minRange', async () => {
    const spy = jest.fn();
    const { container } = render(
      <RangeSlider defaultValue={[30, 60]} minRange={10} onChangeEnd={spy} />
    );

    await act(async () => {
      getSliders()[0].focus();
    });
    await userEvent.keyboard('{Home}');
    expectInputValue('0', container, 0);
    expect(spy).toHaveBeenLastCalledWith([0, 60]);

    await userEvent.keyboard('{End}');
    expectInputValue('50', container, 0);
    expectInputValue('60', container, 1);

    await act(async () => {
      getSliders()[1].focus();
    });
    await userEvent.keyboard('{End}');
    expectInputValue('100', container, 1);

    await userEvent.keyboard('{Home}');
    expectInputValue('50', container, 0);
    expectInputValue('60', container, 1);
    expect(spy).toHaveBeenLastCalledWith([50, 60]);
  });

  it('moves Home and End to the current range limits without pushing the other thumb', () => {
    const onChange = jest.fn();
    const onChangeEnd = jest.fn();
    const { container } = render(
      <RangeSlider
        defaultValue={[30, 60]}
        minRange={10}
        maxRange={40}
        pushOnOverlap={false}
        onChange={onChange}
        onChangeEnd={onChangeEnd}
      />
    );
    const thumbs = getSliders();
    for (const [index, key, from, to] of [
      [0, 'Home', 20, 60],
      [0, 'End', 50, 60],
      [1, 'End', 50, 90],
      [1, 'Home', 50, 60],
    ] as const) {
      fireEvent.keyDown(thumbs[index], { key });
      expect(thumbs[index]).toHaveFocus();
      expectInputValue(String(from), container, 0);
      expectInputValue(String(to), container, 1);
      expect(onChange).toHaveBeenLastCalledWith([from, to]);
      expect(onChangeEnd).toHaveBeenLastCalledWith([from, to]);
    }
  });

  it.each([
    [0, 'Home', 'ArrowRight', [19.25, 60]],
    [1, 'End', 'ArrowLeft', [30, 70.75]],
  ] as const)('preserves thumb %i after %s and a blocked arrow', (index, key, arrow, value) => {
    const onChangeEnd = jest.fn();
    const { container } = render(
      <RangeSlider
        defaultValue={[30, 60]}
        maxRange={40.75}
        precision={0}
        pushOnOverlap={false}
        onChangeEnd={onChangeEnd}
      />
    );
    const thumbs = getSliders();
    fireEvent.keyDown(thumbs[index], { key });
    fireEvent.keyDown(thumbs[1 - index], { key: arrow });
    expect(onChangeEnd.mock.calls).toEqual([[value], [value]]);
    expectInputValue(String(value[0]), container, 0);
    expectInputValue(String(value[1]), container, 1);
  });

  it('keeps the fractional maxRange stop inherited from a keyboard move on the other thumb', () => {
    const onChangeEnd = jest.fn();
    render(
      <RangeSlider
        defaultValue={[30, 60]}
        maxRange={40}
        pushOnOverlap={false}
        largeStep={0.25}
        onChangeEnd={onChangeEnd}
      />
    );
    const [from, to] = getSliders();
    fireEvent.keyDown(to, { key: 'PageUp' });
    fireEvent.keyDown(from, { key: 'Home' });
    fireEvent.keyDown(from, { key: 'ArrowRight' });
    fireEvent.keyDown(to, { key: 'End' });
    expect(onChangeEnd.mock.calls).toEqual([
      [[30, 60.25]],
      [[20.25, 60.25]],
      [[21.25, 60.25]],
      [[21.25, 61.25]],
    ]);
  });

  it.each([
    [0, 'PageUp', 'ltr', false, 20, 50],
    [1, 'ArrowLeft', 'ltr', false, 20, 50],
    [1, 'ArrowRight', 'rtl', false, 20, 50],
    [0, 'PageUp', 'ltr', true, 50, 100],
    [1, 'ArrowLeft', 'ltr', true, 0, 20],
  ] as const)(
    'handles a mark collision on thumb %i with %s in %s and pushOnOverlap=%s',
    (index, key, dir, pushOnOverlap, from, to) => {
      const events: [string, RangeSlider.Value][] = [];
      const { container } = render(
        <DirectionProvider initialDirection={dir} detectDirection={false}>
          <RangeSlider
            defaultValue={[20, 50]}
            marks={[0, 20, 50, 100].map((value) => ({ value }))}
            restrictToMarks
            pushOnOverlap={pushOnOverlap}
            onChange={(value) => events.push(['change', value])}
            onChangeEnd={(value) => events.push(['end', value])}
          />
        </DirectionProvider>
      );
      const thumb = getSliders()[index];
      fireEvent.keyDown(thumb, { key });
      expect(thumb).toHaveFocus();
      expectInputValue(String(from), container, 0);
      expectInputValue(String(to), container, 1);
      expect(events).toEqual([
        ['change', [from, to]],
        ['end', [from, to]],
      ]);
    }
  );

  it('uses thumbLabel as aria-label for both thumbs', () => {
    const { container } = render(<RangeSlider defaultValue={[20, 80]} thumbLabel="Price" />);
    const sliders = getSliders();
    expect(sliders[0]).toHaveAttribute('aria-label', 'Price');
    expect(sliders[1]).toHaveAttribute('aria-label', 'Price');
    expect(container.querySelector('.mantine-RangeSlider-root')).not.toHaveAttribute('thumbLabel');
  });

  it('prefers thumbFromLabel and thumbToLabel over thumbLabel', () => {
    render(
      <RangeSlider
        defaultValue={[20, 80]}
        thumbLabel="Price"
        thumbFromLabel="Min"
        thumbToLabel="Max"
      />
    );
    const sliders = getSliders();
    expect(sliders[0]).toHaveAttribute('aria-label', 'Min');
    expect(sliders[1]).toHaveAttribute('aria-label', 'Max');
  });

  describe('keyboard steps from the resolved value', () => {
    it.each([
      [0, 'ArrowRight', 'ArrowRight', [21, 60], [20, 61], false],
      [1, 'ArrowLeft', 'ArrowLeft', [20, 59], [19, 60], false],
      [0, 'PageUp', 'PageDown', [30, 60], [20, 50], false],
      [1, 'ArrowUp', 'End', [20, 61], [50, 60], false],
      [0, 'ArrowRight', 'ArrowRight', [35, 60], [20, 85], true],
    ] as const)(
      'ignores rejected edits to thumb %i when switching thumbs (%s, %s, %j, %j, marks=%s)',
      async (index, firstKey, secondKey, rejected, accepted, marked) => {
        const events: [string, RangeSlider.Value][] = [];
        const marks = [0, 20, 35, 45, 60, 85, 100].map((value) => ({ value }));

        function Controlled() {
          const [value, setValue] = useState<RangeSlider.Value>([20, 60]);
          const [reject, setReject] = useState(true);
          return (
            <form>
              <RangeSlider
                name="clip"
                value={value}
                restrictToMarks={marked}
                marks={marked ? marks : undefined}
                onChange={(next) => {
                  events.push(['change', next]);
                  if (reject) {
                    setReject(false);
                  } else {
                    setValue(next);
                  }
                }}
                onChangeEnd={(next) => events.push(['end', next])}
              />
            </form>
          );
        }

        const { container } = render(<Controlled />);
        const thumbs = getSliders();
        const expectRange = ([from, to]: readonly [number, number]) => {
          expect(thumbs[0]).toHaveAttribute('aria-valuenow', String(from));
          expect(thumbs[1]).toHaveAttribute('aria-valuenow', String(to));
          const data = new FormData(container.querySelector('form')!);
          expect(data.get('clip_from')).toBe(String(from));
          expect(data.get('clip_to')).toBe(String(to));
        };

        act(() => thumbs[index].focus());
        await userEvent.keyboard(`{${firstKey}}`);
        expectRange([20, 60]);
        await userEvent.tab({ shift: index === 1 });
        expect(thumbs[1 - index]).toHaveFocus();
        await userEvent.keyboard(`{${secondKey}}`);
        expectRange(accepted);
        expect(events).toEqual([
          ['change', rejected],
          ['end', rejected],
          ['change', accepted],
          ['end', accepted],
        ]);
      }
    );

    it.each([
      [0, 'ArrowRight', [21, 60], [22, 60]],
      [1, 'ArrowLeft', [20, 59], [20, 58]],
    ] as const)(
      'retries thumb %i on repeated %s until the parent updates the value',
      (index, key, first, second) => {
        const onChange = jest.fn();
        const onChangeEnd = jest.fn();
        const view = (value: RangeSlider.Value) => (
          <RangeSlider value={value} onChange={onChange} onChangeEnd={onChangeEnd} />
        );
        const { rerender } = render(view([20, 60]));
        const thumb = getSliders()[index];
        act(() => thumb.focus());
        fireEvent.keyDown(thumb, { key });
        fireEvent.keyDown(thumb, { key, repeat: true });
        expect(thumb).toHaveAttribute('aria-valuenow', index === 0 ? '20' : '60');
        rerender(view([...first]));
        fireEvent.keyDown(thumb, { key, repeat: true });
        expect(onChange.mock.calls).toEqual([[first], [first], [second]]);
        expect(onChangeEnd.mock.calls).toEqual(onChange.mock.calls);
      }
    );

    it('uses the accepted sibling for the announced and requested maximum after a rejected edit', async () => {
      const onChange = jest.fn();
      const onChangeEnd = jest.fn();
      const view = (value: RangeSlider.Value) => (
        <RangeSlider
          value={value}
          pushOnOverlap={false}
          minRange={10}
          maxRange={40}
          scale={(number) => number * 2}
          onChange={onChange}
          onChangeEnd={onChangeEnd}
        />
      );
      const { rerender } = render(view([30, 60]));
      const [from, to] = getSliders();
      act(() => from.focus());
      await userEvent.keyboard('{ArrowRight}');
      await userEvent.tab();
      expect(to).toHaveFocus();
      expect(to).toHaveAttribute('aria-valuemax', '140');
      await userEvent.keyboard('{End}');
      expect(onChange.mock.calls).toEqual([[[31, 60]], [[30, 70]]]);
      expect(onChangeEnd.mock.calls).toEqual(onChange.mock.calls);
      expect(to).toHaveAttribute('aria-valuenow', '120');
      rerender(view([30, 70]));
      expect(to).toHaveAttribute('aria-valuenow', '140');
      expect(from).toHaveAttribute('aria-valuemin', '60');
    });

    it('retains an accepted fractional step when the next step is rejected', () => {
      const onChange = jest.fn();
      const view = (value: RangeSlider.Value) => (
        <RangeSlider value={value} minRange={0} largeStep={0.25} onChange={onChange} />
      );
      const { rerender } = render(view([1, 5]));
      const [from, to] = getSliders();
      fireEvent.keyDown(from, { key: 'PageUp' });
      rerender(view([1.25, 5]));
      fireEvent.keyDown(from, { key: 'PageUp' });
      fireEvent.keyDown(to, { key: 'ArrowDown' });
      rerender(view([1.25, 4]));
      fireEvent.keyDown(from, { key: 'ArrowUp' });
      expect(onChange.mock.calls).toEqual([[[1.25, 5]], [[1.5, 5]], [[1.25, 4]], [[2.25, 4]]]);
    });

    it.each<FormMode>(['uncontrolled', 'controlled'])(
      'steps from the reset value after form.reset() in %s form mode',
      async (mode) => {
        let form!: UseFormReturnType<{ range: [number, number] }>;

        function Wrapper() {
          form = useForm({ mode, initialValues: { range: [10, 50] } });
          return <RangeSlider {...form.getInputProps('range')} />;
        }

        render(<Wrapper />);
        act(() => getSliders()[0].focus());
        await userEvent.keyboard('{ArrowRight}{ArrowRight}{ArrowRight}{ArrowRight}{ArrowRight}');
        expect(form.getValues().range).toStrictEqual([15, 50]);

        act(() => form.reset());
        expect(getSliders()[0]).toHaveAttribute('aria-valuenow', '10');

        await userEvent.keyboard('{ArrowRight}');
        expect(form.getValues().range).toStrictEqual([11, 50]);

        act(() => form.setFieldValue('range', [30, 40]));
        await userEvent.keyboard('{ArrowLeft}');
        expect(form.getValues().range).toStrictEqual([29, 40]);
      }
    );

    it('steps from the reset value inside a wrapper that spreads getInputProps', async () => {
      let form!: UseFormReturnType<{ range: [number, number] }>;

      function PriceRange(props: RangeSliderProps) {
        return <RangeSlider min={0} max={100} {...props} />;
      }

      function Wrapper() {
        form = useForm({ initialValues: { range: [10, 50] } });
        return <PriceRange {...form.getInputProps('range')} />;
      }

      render(<Wrapper />);
      act(() => getSliders()[0].focus());
      await userEvent.keyboard('{ArrowRight}{ArrowRight}');
      act(() => {
        form.setFieldValue('range', [20, 50]);
        form.reset();
      });
      expect(getSliders()[0]).toHaveAttribute('aria-valuenow', '10');
      await userEvent.keyboard('{ArrowRight}');
      expect(form.getValues().range).toStrictEqual([11, 50]);
    });

    it('steps from the current value for non-form controlled and uncontrolled callers', async () => {
      function Controlled() {
        const [value, setValue] = useState<[number, number]>([10, 50]);
        return (
          <>
            <RangeSlider value={value} onChange={setValue} />
            <button type="button" onClick={() => setValue([10, 50])}>
              reset
            </button>
          </>
        );
      }

      const { unmount } = render(<Controlled />);
      act(() => getSliders()[0].focus());
      await userEvent.keyboard('{ArrowRight}{ArrowRight}');
      expect(getSliders()[0]).toHaveAttribute('aria-valuenow', '12');
      await userEvent.click(screen.getByRole('button', { name: 'reset' }));
      act(() => getSliders()[0].focus());
      await userEvent.keyboard('{ArrowRight}');
      expect(getSliders()[0]).toHaveAttribute('aria-valuenow', '11');
      unmount();

      const spy = jest.fn();
      render(<RangeSlider defaultValue={[10, 50]} onChange={spy} />);
      act(() => getSliders()[1].focus());
      await userEvent.keyboard('{ArrowLeft}{ArrowLeft}');
      expect(spy).toHaveBeenLastCalledWith([10, 48]);
      expect(getSliders()[1]).toHaveAttribute('aria-valuenow', '48');
    });
  });

  it('sets contrast color for light colors when autoContrast is enabled', () => {
    const { container } = render(<RangeSlider {...defaultProps} color="yellow" />, {
      autoContrast: true,
    });
    expect(container.querySelector('.mantine-RangeSlider-root')).toHaveStyle({
      '--slider-contrast-color': 'var(--mantine-color-yellow-contrast)',
    });
  });

  it('keeps white contrast color when autoContrast is disabled on the component', () => {
    const { container } = render(
      <RangeSlider {...defaultProps} color="yellow" autoContrast={false} />,
      { autoContrast: true }
    );
    expect(container.querySelector('.mantine-RangeSlider-root')).toHaveStyle({
      '--slider-contrast-color': 'var(--mantine-color-white)',
    });
  });

  it('keeps both thumbs keyboard-operable with thumbProps and Styles API refs', () => {
    const fromRef = { current: null };
    const releaseTo = jest.fn();
    const toRef = jest.fn(() => releaseTo);
    const releaseAttribute = jest.fn();
    const attributeRef = jest.fn((node: HTMLDivElement) => () => releaseAttribute(node));
    const onChangeEnd = jest.fn();
    const { unmount } = render(
      <RangeSlider
        defaultValue={[20, 70]}
        thumbFromLabel="From"
        thumbToLabel="To"
        thumbProps={(index) => ({ ref: index === 0 ? fromRef : toRef })}
        attributes={{ thumb: { ref: attributeRef, 'aria-label': 'Overridden label' } }}
        onChangeEnd={onChangeEnd}
      />
    );
    const [from, to] = getSliders();
    expect(fromRef.current).toBe(from);
    expect(toRef).toHaveBeenCalledWith(to);
    expect(attributeRef).toHaveBeenCalledWith(from);
    expect(attributeRef).toHaveBeenCalledWith(to);
    expect(from).toHaveAccessibleName('Overridden label');
    expect(to).toHaveAccessibleName('Overridden label');
    act(() => from.focus());
    fireEvent.keyDown(from, { key: 'PageDown' });
    expect(from).toHaveFocus();
    expect(onChangeEnd).toHaveBeenLastCalledWith([10, 70]);
    act(() => to.focus());
    fireEvent.keyDown(to, { key: 'PageUp' });
    expect(to).toHaveFocus();
    expect(onChangeEnd).toHaveBeenLastCalledWith([10, 80]);

    expect(releaseTo).not.toHaveBeenCalled();
    expect(releaseAttribute).not.toHaveBeenCalled();
    unmount();
    expect(fromRef.current).toBeNull();
    expect(releaseTo).toHaveBeenCalledTimes(1);
    expect(releaseAttribute).toHaveBeenCalledTimes(2);
    expect(releaseAttribute).toHaveBeenCalledWith(from);
    expect(releaseAttribute).toHaveBeenCalledWith(to);
  });

  it.each([
    [10, 90, 0, 100],
    [0, 100, 10, 90],
  ])(
    'excludes contextual marks from both thumbs and sibling pushes (%s–%s, domain %s–%s)',
    (min, max, from, to) => {
      const onChangeEnd = jest.fn();
      const { container } = render(
        <RangeSlider
          min={min}
          max={max}
          domain={[from, to]}
          defaultValue={[20, 80]}
          restrictToMarks
          marks={[0, 20, 50, 80, 100].map((value) => ({ value, label: `Mark ${value}` }))}
          onChangeEnd={onChangeEnd}
        />
      );
      const thumbs = getSliders();
      for (const [index, key, lower, upper] of [
        [1, 'PageUp', 20, 80],
        [0, 'PageDown', 20, 80],
        [0, 'ArrowRight', 50, 80],
        [0, 'PageUp', 50, 80],
        [1, 'ArrowLeft', 20, 50],
        [1, 'PageDown', 20, 50],
      ] as const) {
        fireEvent.keyDown(thumbs[index], { key });
        expectInputValue(String(lower), container, 0);
        expectInputValue(String(upper), container, 1);
        expect(onChangeEnd).toHaveBeenLastCalledWith([lower, upper]);
      }
      expect(screen.getByText('Mark 0')).toBeInTheDocument();
      expect(screen.getByText('Mark 100')).toBeInTheDocument();
    }
  );

  it('leaves both thumbs alone when no keyboard marks are selectable', () => {
    const onChange = jest.fn();
    const { container } = render(
      <RangeSlider
        min={10}
        max={90}
        defaultValue={[25, 75]}
        restrictToMarks
        marks={[{ value: 0 }, { value: 100 }]}
        onChange={onChange}
      />
    );
    fireEvent.keyDown(getSliders()[0], { key: 'PageDown' });
    fireEvent.keyDown(getSliders()[1], { key: 'PageUp' });
    expectInputValue('25', container, 0);
    expectInputValue('75', container, 1);
    expect(onChange).not.toHaveBeenCalled();
  });

  it('delivers thumb focus and key handlers before applying an uncanceled Page shortcut', () => {
    const events: string[] = [];
    const onChange = jest.fn();
    render(
      <RangeSlider
        defaultValue={[20, 70]}
        onChange={onChange}
        thumbProps={(index) => ({
          onFocus: () => events.push(`focus ${index}`),
          onBlur: () => events.push(`blur ${index}`),
          onKeyDownCapture: () => events.push(`capture ${index}`),
          onKeyDown: (event) => {
            events.push(`key ${index}`);
            if (event.key === 'PageDown') {
              event.preventDefault();
            }
          },
        })}
      />
    );
    const [from, to] = getSliders();
    act(() => from.focus());
    act(() => to.focus());
    fireEvent.keyDown(to, { key: 'PageDown' });
    expect(onChange).not.toHaveBeenCalled();
    fireEvent.keyDown(to, { key: 'PageUp' });
    expect(onChange).toHaveBeenLastCalledWith([20, 80]);
    expect(to).toHaveFocus();
    expect(events).toEqual([
      'focus 0',
      'blur 0',
      'focus 1',
      'capture 1',
      'key 1',
      'capture 1',
      'key 1',
    ]);
  });

  it.each(['onKeyDown', 'onKeyDownCapture'] as const)(
    'moves the focused thumb once when %s stops propagation',
    (prop) => {
      const stop = jest.fn((event: React.KeyboardEvent) => event.stopPropagation());
      const root = jest.fn();
      const track = jest.fn();
      const end = jest.fn();
      const { container } = render(
        <RangeSlider
          defaultValue={[20, 70]}
          onKeyDown={root}
          onChangeEnd={end}
          thumbProps={() => ({ [prop]: stop })}
          attributes={{ thumb: { [prop]: stop }, trackContainer: { onKeyDown: track } }}
        />
      );
      const [from, to] = getSliders();
      act(() => to.focus());
      fireEvent.keyDown(to, { key: 'PageUp' });
      act(() => from.focus());
      fireEvent.keyDown(from, { key: 'PageDown' });
      expectInputValue('10', container, 0);
      expectInputValue('80', container, 1);
      expect(end.mock.calls).toEqual([[[20, 80]], [[10, 80]]]);
      expect(stop).toHaveBeenCalledTimes(2);
      expect(track).not.toHaveBeenCalled();
      expect(root).not.toHaveBeenCalled();
    }
  );

  it.each(['mouse', 'touch'])('drags the pressed thumb with consumer %s handlers', (device) => {
    jest.useFakeTimers();
    try {
      const onMouseDown = jest.fn();
      const onTouchStart = jest.fn();
      const onChange = jest.fn();
      const { container } = render(
        <RangeSlider
          defaultValue={[49, 51]}
          minRange={0}
          thumbProps={() => ({ onMouseDown, onTouchStart })}
          onChange={onChange}
        />
      );
      const track = container.querySelector('.mantine-RangeSlider-trackContainer')!;
      jest.spyOn(track, 'getBoundingClientRect').mockReturnValue(new DOMRect(0, 0, 100, 40));
      const to = getSliders()[1];
      const point = { clientX: 49, clientY: 20 };
      if (device === 'mouse') {
        fireEvent.mouseDown(to, point);
      } else {
        fireEvent.touchStart(to, { touches: [point], changedTouches: [point] });
      }
      act(() => jest.advanceTimersByTime(20));
      expect(onChange).toHaveBeenLastCalledWith([49, 49]);
      expect(onMouseDown).toHaveBeenCalledTimes(device === 'mouse' ? 1 : 0);
      expect(onTouchStart).toHaveBeenCalledTimes(device === 'touch' ? 1 : 0);
    } finally {
      jest.useRealTimers();
    }
  });
});
