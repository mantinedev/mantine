import { fireEvent, waitFor } from '@testing-library/react';
import { render, screen, tests, userEvent } from '@mantine-tests/core';
import { SliderStylesNames } from '../Slider.context';
import { Slider, SliderProps } from './Slider';

const defaultProps: SliderProps = {
  marks: [{ value: 0, label: 'test-mark' }],
  labelAlwaysOn: true,
  labelTransitionProps: { duration: 0 },
  thumbLabel: 'test-label',
};

const getInput = (container: HTMLElement) => container.querySelector('input[type="hidden"]');

const expectInputValue = (value: string, container: HTMLElement) =>
  expect(getInput(container)).toHaveValue(value);

const pressArrow = (kind: 'right' | 'left') =>
  userEvent.type(screen.getByRole('slider'), kind === 'right' ? '{arrowright}' : '{arrowleft}');

describe('@mantine/core/Slider', () => {
  tests.axe([<Slider {...defaultProps} key="1" />]);
  tests.itSupportsSystemProps<SliderProps, SliderStylesNames>({
    component: Slider,
    props: defaultProps,
    varsResolver: true,
    displayName: '@mantine/core/Slider',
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

  it('provides name and value to hidden input', () => {
    const { container } = render(<Slider name="test-input" value={50} />);
    expectInputValue('50', container);
    expect(getInput(container)).toHaveAttribute('name', 'test-input');
  });

  it('disables hidden input when the component is disabled', () => {
    const { container } = render(<Slider name="test-input" value={50} disabled />);
    expect(getInput(container)).toBeDisabled();
  });

  it('can be controlled with right/left arrows', async () => {
    const spy = jest.fn();
    render(<Slider value={50} step={10} onChange={spy} />);
    await pressArrow('right');
    expect(spy).toHaveBeenLastCalledWith(60);
    await pressArrow('left');
    expect(spy).toHaveBeenLastCalledWith(40);
  });

  it('should scale the value', async () => {
    const { container } = render(<Slider value={50} scale={(v) => v * 2} />);
    await pressArrow('right');
    expectInputValue('100', container);
  });

  it('supports uncontrolled state', async () => {
    const { container } = render(<Slider defaultValue={50} step={10} />);
    expectInputValue('50', container);
    await pressArrow('right');
    expectInputValue('60', container);
    await pressArrow('right');
    expectInputValue('70', container);
    await pressArrow('left');
    expectInputValue('60', container);
    await pressArrow('left');
    expectInputValue('50', container);
  });

  it('does not allow to set value greater than max', async () => {
    const { container } = render(<Slider defaultValue={115} step={10} max={120} />);
    expectInputValue('115', container);
    await pressArrow('right');
    expectInputValue('120', container);
  });

  it('does not allow to set value smaller than min', async () => {
    const { container } = render(<Slider defaultValue={50} step={10} min={45} />);
    expectInputValue('50', container);
    await pressArrow('left');
    expectInputValue('45', container);
  });

  it('shows label on hover', async () => {
    render(<Slider label="test-label" labelTransitionProps={{ duration: 0 }} />);
    expect(screen.queryAllByText('test-label')).toHaveLength(0);
    await userEvent.hover(screen.getByRole('slider'));
    expect(screen.getByText('test-label')).toBeInTheDocument();
    await userEvent.unhover(screen.getByRole('slider'));
    expect(screen.queryAllByText('test-label')).toHaveLength(0);
  });

  it('renders label with current value based on callback', async () => {
    render(
      <Slider
        defaultValue={50}
        step={10}
        label={(val) => `test-label-${val}`}
        labelTransitionProps={{ duration: 0 }}
        labelAlwaysOn
      />
    );
    expect(screen.getByText('test-label-50')).toBeInTheDocument();
    await pressArrow('left');
    expect(screen.getByText('test-label-40')).toBeInTheDocument();
    await pressArrow('right');
    await pressArrow('right');
    expect(screen.getByText('test-label-60')).toBeInTheDocument();
  });

  it('does not set aria-valuetext when thumbValueText is not provided', () => {
    render(<Slider value={50} />);
    expect(screen.getByRole('slider')).not.toHaveAttribute('aria-valuetext');
  });

  it('sets aria-valuetext from string or callback', () => {
    const { rerender } = render(<Slider value={50} thumbValueText="$50" />);
    expect(screen.getByRole('slider')).toHaveAttribute('aria-valuetext', '$50');

    rerender(<Slider value={50} scale={(v) => v * 10} thumbValueText={(value) => `$${value}`} />);
    expect(screen.getByRole('slider')).toHaveAttribute('aria-valuetext', '$500');
  });

  it('clamps initial value based on min prop', () => {
    const { container } = render(<Slider defaultValue={60} min={100} />);
    expectInputValue('100', container);
  });

  it('clamps initial value based on max prop', () => {
    const { container } = render(<Slider defaultValue={120} max={100} />);
    expectInputValue('100', container);
  });

  it('sets data-orientation attribute on root element', () => {
    const { container, rerender } = render(<Slider {...defaultProps} orientation="vertical" />);
    expect(container.querySelector('.mantine-Slider-root')).toHaveAttribute(
      'data-orientation',
      'vertical'
    );

    rerender(<Slider {...defaultProps} />);
    expect(container.querySelector('.mantine-Slider-root')).not.toHaveAttribute(
      'data-orientation',
      'vertical'
    );
  });

  it('will call onChange before onChangeEvent', async () => {
    const changeSpy = jest.fn();
    const endSpy = jest.fn();
    render(
      <Slider
        value={50}
        step={10}
        onChange={() => changeSpy(performance.now())}
        onChangeEnd={() => endSpy(performance.now())}
      />
    );

    await pressArrow('right');
    expect(changeSpy.mock.calls[0][0]).toBeLessThan(
      endSpy.mock.calls[endSpy.mock.calls.length - 1][0]
    );

    await pressArrow('left');
    expect(changeSpy.mock.calls[1][0]).toBeLessThan(
      endSpy.mock.calls[endSpy.mock.calls.length - 1][0]
    );
  });

  it('supports restrictToMarks prop', async () => {
    const spy = jest.fn();
    render(
      <Slider
        defaultValue={50}
        marks={[{ value: 0 }, { value: 25 }, { value: 50 }, { value: 75 }, { value: 100 }]}
        restrictToMarks
        onChange={spy}
      />
    );

    await pressArrow('right');
    expect(spy).toHaveBeenLastCalledWith(75);
    await pressArrow('right');
    expect(spy).toHaveBeenLastCalledWith(100);
    await pressArrow('left');
    expect(spy).toHaveBeenLastCalledWith(75);
    await pressArrow('left');
    expect(spy).toHaveBeenLastCalledWith(50);
  });

  it('moves by largeStep with Shift + Arrow keys', async () => {
    const spy = jest.fn();
    render(<Slider defaultValue={50} step={1} largeStep={10} onChange={spy} />);
    const slider = screen.getByRole('slider');

    await userEvent.type(slider, '{Shift>}{ArrowUp}{/Shift}');
    expect(spy).toHaveBeenLastCalledWith(60);
    await userEvent.type(slider, '{Shift>}{ArrowDown}{/Shift}');
    expect(spy).toHaveBeenLastCalledWith(50);
    await userEvent.type(slider, '{Shift>}{ArrowRight}{/Shift}');
    expect(spy).toHaveBeenLastCalledWith(60);
    await userEvent.type(slider, '{Shift>}{ArrowLeft}{/Shift}');
    expect(spy).toHaveBeenLastCalledWith(50);
  });

  it('uses 10 × step as the default largeStep', async () => {
    const spy = jest.fn();
    render(<Slider defaultValue={0} step={2} onChange={spy} />);
    await userEvent.type(screen.getByRole('slider'), '{Shift>}{ArrowUp}{/Shift}');
    expect(spy).toHaveBeenLastCalledWith(20);
  });

  it('moves by largeStep with PageUp and PageDown', async () => {
    const spy = jest.fn();
    render(<Slider defaultValue={50} largeStep={10} onChange={spy} />);
    const slider = screen.getByRole('slider');

    await userEvent.type(slider, '{PageUp}');
    expect(spy).toHaveBeenLastCalledWith(60);
    await userEvent.type(slider, '{PageDown}');
    expect(spy).toHaveBeenLastCalledWith(50);
  });

  it('still moves by step with plain arrow keys when largeStep is set', async () => {
    const spy = jest.fn();
    render(<Slider defaultValue={50} step={1} largeStep={10} onChange={spy} />);
    await pressArrow('right');
    expect(spy).toHaveBeenLastCalledWith(51);
  });

  it('clamps largeStep to max', async () => {
    const spy = jest.fn();
    render(<Slider defaultValue={95} min={0} max={100} largeStep={10} onChange={spy} />);
    await userEvent.type(screen.getByRole('slider'), '{PageUp}');
    expect(spy).toHaveBeenLastCalledWith(100);
  });

  it('clamps largeStep to min', async () => {
    const spy = jest.fn();
    render(<Slider defaultValue={5} min={0} max={100} largeStep={10} onChange={spy} />);
    await userEvent.type(screen.getByRole('slider'), '{PageDown}');
    expect(spy).toHaveBeenLastCalledWith(0);
  });

  it('ignores largeStep and stays mark-to-mark when restrictToMarks is set', async () => {
    const spy = jest.fn();
    render(
      <Slider
        defaultValue={50}
        marks={[{ value: 0 }, { value: 25 }, { value: 50 }, { value: 75 }, { value: 100 }]}
        restrictToMarks
        largeStep={10}
        onChange={spy}
      />
    );
    const slider = screen.getByRole('slider');

    await userEvent.type(slider, '{Shift>}{ArrowRight}{/Shift}');
    expect(spy).toHaveBeenLastCalledWith(75);
    await userEvent.type(slider, '{PageUp}');
    expect(spy).toHaveBeenLastCalledWith(100);
    await userEvent.type(slider, '{PageDown}');
    expect(spy).toHaveBeenLastCalledWith(75);
  });

  it('calls onChangeEnd with the final value after largeStep', async () => {
    const spy = jest.fn();
    render(<Slider defaultValue={50} largeStep={10} onChangeEnd={spy} />);
    await userEvent.type(screen.getByRole('slider'), '{Shift>}{ArrowUp}{/Shift}');
    expect(spy).toHaveBeenLastCalledWith(60);
  });

  it('preserves a decimal largeStep that is more precise than step', async () => {
    const spy = jest.fn();
    render(<Slider defaultValue={1} min={0} max={10} step={1} largeStep={0.25} onChange={spy} />);
    await userEvent.type(screen.getByRole('slider'), '{Shift>}{ArrowUp}{/Shift}');
    expect(spy).toHaveBeenLastCalledWith(1.25);
  });

  it.each([
    [0, 1.05, 0.1, 1, 'ArrowRight', 1.05],
    [0.04, 1, 0.1, 0.14, 'ArrowLeft', 0.04],
    [0.25, 10.25, 0.5, 0.25, 'ArrowRight', 0.75],
    [1.5, 5.5, 1, 1.5, 'ArrowRight', 2.5],
    [1e-7, 1, 1e-5, 0.0000101, 'ArrowLeft', 1e-7],
  ] as const)(
    'preserves precision for bounds %s to %s and step %s',
    async (min, max, step, value, key, expected) => {
      const spy = jest.fn();
      render(<Slider min={min} max={max} step={step} defaultValue={value} onChange={spy} />);
      await userEvent.type(screen.getByRole('slider'), `{${key}}`);
      expect(spy).toHaveBeenLastCalledWith(expected);
    }
  );

  it('keeps pointer steps inside a fractional domain', async () => {
    const onChange = jest.fn();
    const { container } = render(<Slider domain={[0.04, 1]} step={0.1} onChange={onChange} />);
    const track = container.querySelector('.mantine-Slider-trackContainer')!;
    jest.spyOn(track, 'getBoundingClientRect').mockReturnValue(new DOMRect(0, 0, 100, 10));
    fireEvent.mouseDown(track, { clientX: 100, clientY: 5 });
    await waitFor(() => expect(onChange).toHaveBeenCalled());
    fireEvent.mouseUp(document);
    expect(onChange).toHaveBeenLastCalledWith(1);
  });

  it('calls onChangeEnd with the tapped value when released within one frame', async () => {
    const onChange = jest.fn();
    const onChangeEnd = jest.fn();
    const { container } = render(
      <Slider defaultValue={80} step={10} onChange={onChange} onChangeEnd={onChangeEnd} />
    );
    const track = container.querySelector('.mantine-Slider-trackContainer')!;
    jest.spyOn(track, 'getBoundingClientRect').mockReturnValue(new DOMRect(0, 0, 100, 10));
    fireEvent.mouseDown(track, { clientX: 30, clientY: 5 });
    fireEvent.mouseUp(document);
    await waitFor(() => expect(onChangeEnd).toHaveBeenCalledTimes(1));
    expect(onChange).toHaveBeenLastCalledWith(30);
    expect(onChangeEnd).toHaveBeenCalledWith(30);
  });

  it('domain prop restricts keyboard navigation', async () => {
    const { container } = render(
      <Slider defaultValue={50} min={0} max={100} domain={[30, 70]} step={10} />
    );
    expectInputValue('50', container);

    await pressArrow('left');
    expectInputValue('40', container);

    await pressArrow('left');
    expectInputValue('30', container);

    await pressArrow('left');
    expectInputValue('30', container);

    await pressArrow('right');
    await pressArrow('right');
    await pressArrow('right');
    expectInputValue('60', container);

    await pressArrow('right');
    expectInputValue('70', container);

    await pressArrow('right');
    expectInputValue('70', container);
  });

  it('keeps keyboard navigation within min and max when domain is wider', async () => {
    const { container } = render(
      <Slider defaultValue={80} min={10} max={90} domain={[0, 100]} step={10} />
    );

    await pressArrow('right');
    expectInputValue('90', container);

    await pressArrow('right');
    expectInputValue('90', container);

    await userEvent.type(screen.getByRole('slider'), '{home}');
    expectInputValue('10', container);

    await pressArrow('left');
    expectInputValue('10', container);

    await userEvent.type(screen.getByRole('slider'), '{end}');
    expectInputValue('90', container);
  });

  it('renders marks with labels', () => {
    const { container } = render(
      <Slider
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
    expect(container.querySelectorAll('.mantine-Slider-mark')).toHaveLength(3);
  });

  it('renders marks without labels', () => {
    const { container } = render(
      <Slider marks={[{ value: 0 }, { value: 25 }, { value: 50 }, { value: 75 }, { value: 100 }]} />
    );
    expect(container.querySelectorAll('.mantine-Slider-mark')).toHaveLength(5);
  });

  it('renders thumbChildren inside thumb', () => {
    render(
      <Slider defaultValue={50} thumbChildren={<div data-testid="thumb-content">Custom</div>} />
    );
    expect(screen.getByTestId('thumb-content')).toBeInTheDocument();
    expect(screen.getByText('Custom')).toBeInTheDocument();
  });

  it('passes thumbProps to the thumb element', () => {
    render(
      <Slider
        defaultValue={40}
        thumbProps={{
          'aria-labelledby': 'volume-label',
          'aria-describedby': 'volume-help',
          id: 'volume-thumb',
          className: 'custom-thumb',
          style: { color: 'red' },
        }}
      />
    );

    const thumb = screen.getByRole('slider');
    expect(thumb).toHaveAttribute('aria-labelledby', 'volume-label');
    expect(thumb).toHaveAttribute('aria-describedby', 'volume-help');
    expect(thumb).toHaveAttribute('id', 'volume-thumb');
    expect(thumb).toHaveClass('custom-thumb');
    expect(thumb).toHaveClass('mantine-Slider-thumb');
    expect(thumb).toHaveStyle({ color: 'rgb(255, 0, 0)' });
  });

  it('supports Home and End keys', async () => {
    const spy = jest.fn();
    render(<Slider defaultValue={50} min={0} max={100} onChange={spy} />);

    await userEvent.type(screen.getByRole('slider'), '{End}');
    expect(spy).toHaveBeenLastCalledWith(100);

    await userEvent.type(screen.getByRole('slider'), '{Home}');
    expect(spy).toHaveBeenLastCalledWith(0);
  });

  it('automatically calculates precision based on step', async () => {
    const { container } = render(<Slider defaultValue={5} step={0.1} />);
    await pressArrow('right');
    expectInputValue('5.1', container);

    await pressArrow('right');
    expectInputValue('5.2', container);
  });

  it('respects explicit precision prop', async () => {
    const { container, rerender } = render(<Slider defaultValue={5} step={1} precision={2} />);
    await pressArrow('right');
    expectInputValue('6', container);

    rerender(<Slider defaultValue={5.12} step={0.1} precision={3} />);
    await userEvent.type(screen.getByRole('slider'), '{arrowright}');
    expectInputValue('5.22', container);
  });

  it('sets aria-disabled when disabled', () => {
    render(<Slider defaultValue={50} disabled />);
    expect(screen.getByRole('slider')).toHaveAttribute('aria-disabled', 'true');
  });

  it('sets aria-orientation', () => {
    const { rerender } = render(<Slider defaultValue={50} />);
    expect(screen.getByRole('slider')).toHaveAttribute('aria-orientation', 'horizontal');

    rerender(<Slider defaultValue={50} orientation="vertical" />);
    expect(screen.getByRole('slider')).toHaveAttribute('aria-orientation', 'vertical');
  });
});
