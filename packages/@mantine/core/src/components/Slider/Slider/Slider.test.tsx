import { act, fireEvent, waitFor } from '@testing-library/react';
import { render, screen, tests, userEvent } from '@mantine-tests/core';
import { DirectionProvider } from '../../../core';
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

function clickTrack(container: HTMLElement, clientX: number, clientY: number) {
  jest.useFakeTimers();
  try {
    const track = container.querySelector('.mantine-Slider-trackContainer')!;
    jest.spyOn(track, 'getBoundingClientRect').mockReturnValue(new DOMRect(0, 0, 160, 80));
    fireEvent.mouseDown(track, { clientX, clientY });
    act(() => {
      jest.advanceTimersByTime(20);
    });
    fireEvent.mouseUp(document);
    act(() => {
      jest.advanceTimersByTime(1);
    });
  } finally {
    jest.useRealTimers();
  }
}

describe('@mantine/core/Slider', () => {
  it.each([
    [10, 90, 0, 100],
    [0, 100, 10, 90],
  ])('keeps keyboard navigation within both bounds (%s–%s, domain %s–%s)', (min, max, from, to) => {
    const onChangeEnd = jest.fn();
    const { container } = render(
      <Slider
        min={min}
        max={max}
        domain={[from, to]}
        defaultValue={50}
        restrictToMarks
        marks={[0, 20, 50, 80, 100].map((value) => ({ value, label: `Mark ${value}` }))}
        onChangeEnd={onChangeEnd}
      />
    );
    const thumb = screen.getByRole('slider');
    for (const [key, expected] of [
      ['End', 80],
      ['PageUp', 80],
      ['ArrowLeft', 50],
      ['Home', 20],
      ['PageDown', 20],
      ['ArrowRight', 50],
    ] as const) {
      fireEvent.keyDown(thumb, { key });
      expectInputValue(String(expected), container);
      expect(onChangeEnd).toHaveBeenLastCalledWith(expected);
    }
    expect(screen.getByText('Mark 0')).toBeInTheDocument();
    expect(screen.getByText('Mark 100')).toBeInTheDocument();
  });

  it.each(['omitted', 'empty'])(
    'uses numeric steps with %s marks and restrictToMarks',
    (source) => {
      const events: string[] = [];
      const { container } = render(
        <form>
          <Slider
            {...(source === 'empty' ? { marks: [] } : {})}
            restrictToMarks
            name="volume"
            min={0.1}
            max={0.9}
            domain={[0, 1]}
            defaultValue={0.2}
            step={0.1}
            largeStep={0.3}
            scale={(value) => value * 10}
            thumbValueText={(value) => `${value} units`}
            onChange={(value) => events.push(`change ${value}`)}
            onChangeEnd={(value) => events.push(`end ${value}`)}
          />
        </form>
      );
      const thumb = screen.getByRole('slider');
      const expectUpdate = (value: number) => {
        const scaled = String(value * 10);
        expect(thumb).toHaveAttribute('aria-valuenow', scaled);
        expect(thumb).toHaveAttribute('aria-valuetext', `${scaled} units`);
        expectInputValue(scaled, container);
        expect(new FormData(container.querySelector('form')!).get('volume')).toBe(scaled);
        expect(events).toEqual([`change ${value}`, `end ${value}`]);
        events.length = 0;
      };

      expect(thumb).toHaveAttribute('aria-valuemin', '1');
      expect(thumb).toHaveAttribute('aria-valuemax', '9');
      for (const [key, shiftKey, expected] of [
        ['ArrowRight', false, 0.3],
        ['PageUp', false, 0.9],
        ['ArrowLeft', true, 0.1],
        ['Home', false, 0.1],
        ['End', false, 0.9],
        ['ArrowUp', false, 0.9],
      ] as const) {
        expect(fireEvent.keyDown(thumb, { key, shiftKey })).toBe(false);
        expect(thumb).toHaveFocus();
        expectUpdate(expected);
      }

      clickTrack(container, 45, 40);
      expectUpdate(0.3);
    }
  );

  it.each([undefined, 0.25, 0, -1, NaN, Infinity])(
    'ignores largeStep=%s for both distance and precision when restricted without marks',
    (largeStep) => {
      const onChangeEnd = jest.fn();
      render(
        <Slider
          restrictToMarks
          step={3}
          largeStep={largeStep}
          defaultValue={40.25}
          onChangeEnd={onChangeEnd}
        />
      );
      const thumb = screen.getByRole('slider');
      for (const [key, shiftKey, value] of [
        ['PageUp', false, 70],
        ['ArrowRight', false, 73],
        ['ArrowLeft', true, 43],
      ] as const) {
        expect(fireEvent.keyDown(thumb, { key, shiftKey })).toBe(false);
        expect(thumb).toHaveAttribute('aria-valuenow', String(value));
      }
      expect(onChangeEnd.mock.calls).toEqual([[70], [73], [43]]);
    }
  );

  it.each([
    { marks: [{ value: NaN, hidden: true }] },
    { domain: [0, 5] as [number, number] },
    { step: 0 },
    { precision: 101 },
  ])('keeps invalid restricted configurations inactive for keys: %j', (props) => {
    const onChange = jest.fn();
    const onChangeEnd = jest.fn();
    render(
      <Slider
        min={10}
        max={90}
        defaultValue={50}
        restrictToMarks
        onChange={onChange}
        onChangeEnd={onChangeEnd}
        {...props}
      />
    );
    const thumb = screen.getByRole('slider');
    for (const key of ['ArrowRight', 'PageUp', 'Home', 'End']) {
      expect(fireEvent.keyDown(thumb, { key })).toBe(true);
    }
    expect(thumb).toHaveAttribute('aria-valuemin', '50');
    expect(thumb).toHaveAttribute('aria-valuemax', '50');
    expect(onChange).not.toHaveBeenCalled();
    expect(onChangeEnd).not.toHaveBeenCalled();
  });

  it.each([
    { mode: 'steps', restrictToMarks: false, marks: [], next: 5 },
    { mode: 'empty marks', restrictToMarks: true, marks: [], next: 5 },
    { mode: 'marks', restrictToMarks: true, marks: [{ value: 3 }, { value: 7 }], next: 7 },
  ])(
    'focuses the thumb on the first key after a track click with a custom ref and $mode',
    async ({ restrictToMarks, marks, next }) => {
      const ref = { current: null };
      const onChangeEnd = jest.fn();
      const { container, unmount } = render(
        <Slider
          max={8}
          domain={[-1, 9]}
          step={2}
          restrictToMarks={restrictToMarks}
          marks={marks}
          thumbProps={{ ref }}
          onChangeEnd={onChangeEnd}
        />
      );
      const thumb = screen.getByRole('slider');

      clickTrack(container, 64, 40);
      expect(container.querySelector('.mantine-Slider-root')).toHaveFocus();
      expect(thumb).toHaveAttribute('aria-valuenow', '3');
      await userEvent.keyboard('{ArrowRight}');
      expect(thumb).toHaveAttribute('aria-valuenow', String(next));
      expectInputValue(String(next), container);
      expect(onChangeEnd.mock.calls).toEqual([[3], [next]]);
      expect(ref.current).toBe(thumb);
      expect(thumb).toHaveFocus();
      unmount();
      expect(ref.current).toBeNull();
    }
  );

  it('attaches and cleans up a shared thumb ref once without refocusing on canceled keys', async () => {
    const cleanup = jest.fn();
    const ref = jest.fn(() => cleanup);
    const { unmount } = render(
      <Slider
        tabIndex={0}
        defaultValue={30}
        thumbProps={{ ref }}
        attributes={{ thumb: { ref } }}
        onKeyDown={(event) => {
          if (event.key === 'Home') {
            event.preventDefault();
          }
        }}
      />
    );
    const thumb = screen.getByRole('slider');
    expect(ref).toHaveBeenCalledWith(thumb);
    await userEvent.tab();
    await userEvent.keyboard('{Home}');
    expect(thumb).not.toHaveFocus();
    expect(thumb).toHaveAttribute('aria-valuenow', '30');
    await userEvent.keyboard('{End}');
    expect(thumb).toHaveFocus();
    expect(thumb).toHaveAttribute('aria-valuenow', '100');
    expect(ref).toHaveBeenCalledTimes(1);
    expect(cleanup).not.toHaveBeenCalled();
    unmount();
    expect(cleanup).toHaveBeenCalledTimes(1);
  });

  it('keeps focus on nested inputs when a custom thumb ref is provided', async () => {
    const ref = { current: null };
    render(<Slider thumbProps={{ ref }} thumbChildren={<input aria-label="Note" />} />);
    await userEvent.tab();
    expect(ref.current).toHaveFocus();
    await userEvent.tab();
    await userEvent.keyboard('{ArrowLeft}');
    expect(screen.getByRole('textbox', { name: 'Note' })).toHaveFocus();
  });

  it.each([false, true])(
    'leaves editing keys to thumb content with stopPropagation=%s',
    async (stop) => {
      const onChangeEnd = jest.fn();
      const ref = { current: null };
      const { container } = render(
        <Slider
          restrictToMarks
          defaultValue={50}
          thumbProps={{ ref, onKeyDown: stop ? (event) => event.stopPropagation() : undefined }}
          thumbChildren={<input aria-label="Note" defaultValue="draft" />}
          onChangeEnd={onChangeEnd}
        />
      );
      const thumb = screen.getByRole('slider');
      const input = screen.getByRole('textbox', { name: 'Note' });
      expect(ref.current).toBe(thumb);
      await userEvent.tab();
      expect(thumb).toHaveFocus();
      await userEvent.keyboard('{ArrowRight}');
      expectInputValue('51', container);
      await userEvent.tab();
      expect(input).toHaveFocus();
      await userEvent.keyboard('{Home}{ArrowRight}x');
      expect(input).toHaveFocus();
      expect(input).toHaveValue('dxraft');
      expectInputValue('51', container);
      expect(onChangeEnd.mock.calls).toEqual([[51]]);
    }
  );

  it('does not enable step keys on a slider inside a disabled fieldset', () => {
    const onChange = jest.fn();
    const onChangeEnd = jest.fn();
    const { container } = render(
      <fieldset disabled>
        <Slider defaultValue={50} restrictToMarks onChange={onChange} onChangeEnd={onChangeEnd} />
      </fieldset>
    );
    const root = container.querySelector('.mantine-Slider-root')!;
    for (const key of ['ArrowRight', 'PageUp', 'Home', 'End']) {
      expect(fireEvent.keyDown(root, { key })).toBe(true);
    }
    expectInputValue('50', container);
    expect(onChange).not.toHaveBeenCalled();
    expect(onChangeEnd).not.toHaveBeenCalled();
  });

  it('leaves its value alone when no keyboard marks are selectable', () => {
    const onChange = jest.fn();
    const { container } = render(
      <Slider
        min={10}
        max={90}
        defaultValue={50}
        restrictToMarks
        marks={[{ value: 0 }, { value: 100 }]}
        onChange={onChange}
      />
    );
    for (const key of ['Home', 'End', 'PageUp', 'PageDown']) {
      fireEvent.keyDown(screen.getByRole('slider'), { key });
    }
    expectInputValue('50', container);
    expect(onChange).not.toHaveBeenCalled();
  });

  it('runs thumb and root listeners before committing an uncanceled shortcut', () => {
    const events: string[] = [];
    const { container } = render(
      <Slider
        defaultValue={50}
        thumbProps={{
          onKeyDown: (event) => {
            events.push('thumb');
            if (event.key === 'PageDown') {
              event.preventDefault();
            }
          },
        }}
        onKeyDown={() => events.push('root')}
        onChangeEnd={(value) => events.push(`end ${value}`)}
      />
    );
    const thumb = screen.getByRole('slider');
    fireEvent.keyDown(thumb, { key: 'PageDown' });
    expectInputValue('50', container);
    fireEvent.keyDown(thumb, { key: 'PageUp' });
    expectInputValue('60', container);
    expect(events).toEqual(['thumb', 'root', 'thumb', 'root', 'end 60']);
  });

  it('composes thumb listeners at the thumb without forwarding stopped Page shortcuts', () => {
    const stop = jest.fn((event: React.KeyboardEvent) => event.stopPropagation());
    const cancelDown = jest.fn((event: React.KeyboardEvent) => {
      if (event.key === 'PageDown') {
        event.preventDefault();
      }
    });
    const root = jest.fn();
    const end = jest.fn();
    const { container } = render(
      <Slider
        defaultValue={50}
        onKeyDown={root}
        onChangeEnd={end}
        thumbProps={{ onKeyDown: stop }}
        attributes={{ thumb: { onKeyDown: cancelDown } }}
      />
    );
    const thumb = screen.getByRole('slider');
    fireEvent.keyDown(thumb, { key: 'PageDown' });
    fireEvent.keyDown(thumb, { key: 'PageUp' });
    expectInputValue('60', container);
    expect(end.mock.calls).toEqual([[60]]);
    expect(stop).toHaveBeenCalledTimes(2);
    expect(cancelDown).toHaveBeenCalledTimes(2);
    expect(root).not.toHaveBeenCalled();
  });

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

  it('sets data-variant attribute on the root element', () => {
    const { container, rerender } = render(<Slider />);
    expect(container.querySelector('.mantine-Slider-root')).toHaveAttribute(
      'data-variant',
      'default'
    );

    rerender(<Slider variant="filled" />);
    expect(container.querySelector('.mantine-Slider-root')).toHaveAttribute(
      'data-variant',
      'filled'
    );
  });

  it('resolves thumb size from size and thumbSize props', () => {
    const { container, rerender } = render(<Slider size="xl" />);
    expect(container.querySelector('.mantine-Slider-root')).toHaveStyle({
      '--slider-thumb-size': 'var(--slider-thumb-size-xl)',
    });

    rerender(<Slider size={20} />);
    expect(container.querySelector('.mantine-Slider-root')).toHaveStyle({
      '--slider-thumb-size': 'calc(var(--slider-size) + calc(0.625rem * var(--mantine-scale)))',
    });

    rerender(<Slider size="xl" thumbSize={30} />);
    expect(container.querySelector('.mantine-Slider-root')).toHaveStyle({
      '--slider-thumb-size': 'calc(1.875rem * var(--mantine-scale))',
    });
  });

  it('provides name and value to hidden input', () => {
    const { container } = render(<Slider name="test-input" value={50} />);
    expectInputValue('50', container);
    expect(getInput(container)).toHaveAttribute('name', 'test-input');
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

  it('keeps decimal step precision when largeStep is omitted', async () => {
    const onChange = jest.fn();
    render(<Slider defaultValue={0.46} step={0.23} onChange={onChange} />);
    await pressArrow('right');
    expect(onChange).toHaveBeenLastCalledWith(0.69);
  });

  it('increments by ten steps when the step is written in scientific notation', async () => {
    const onChange = jest.fn();
    render(<Slider defaultValue={0.000001} step={1e-7} onChange={onChange} />);
    await userEvent.keyboard('{Tab}{PageUp}');
    expect(onChange).toHaveBeenLastCalledWith(0.000002);
  });

  it.each([
    [0.12, '{PageUp}', 0.124],
    [-0.12, '{PageDown}', -0.124],
  ] as const)('reaches the fractional endpoint from %s with %s', async (value, key, bound) => {
    const onChangeEnd = jest.fn();
    render(
      <Slider
        min={-0.124}
        max={0.124}
        defaultValue={value}
        step={0.01}
        largeStep={1}
        onChangeEnd={onChangeEnd}
      />
    );
    await userEvent.keyboard(`{Tab}${key}`);
    expect(onChangeEnd).toHaveBeenLastCalledWith(bound);
    expect(screen.getByRole('slider')).toHaveAttribute('aria-valuenow', String(bound));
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

  it.each([
    [85, '{PageUp}', 90],
    [15, '{Shift>}{ArrowLeft}{/Shift}', 10],
  ] as const)(
    'keeps large keyboard steps within the selectable bounds from %s',
    async (value, key, expected) => {
      const onChange = jest.fn();
      const onChangeEnd = jest.fn();
      const { container } = render(
        <Slider
          min={10}
          max={90}
          domain={[0, 100]}
          defaultValue={value}
          onChange={onChange}
          onChangeEnd={onChangeEnd}
        />
      );
      await userEvent.type(screen.getByRole('slider'), key);
      expectInputValue(String(expected), container);
      expect(onChange).toHaveBeenLastCalledWith(expected);
      expect(onChangeEnd).toHaveBeenLastCalledWith(expected);
    }
  );

  it('uses explicit precision for a fractional largeStep', async () => {
    const { container } = render(<Slider defaultValue={1} largeStep={0.25} precision={1} />);
    await userEvent.type(screen.getByRole('slider'), '{PageUp}');
    expectInputValue('1.3', container);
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
    ['horizontal', 'ltr', undefined, 39, 40, 1.25],
    ['horizontal', 'ltr', 2.25, 39, 40, 1.25],
    ['horizontal', 'rtl', 2.25, 121, 40, 1.25],
    ['vertical', 'rtl', 2.25, 80, 61, 1.25],
    ['horizontal', 'ltr', 2.25, 36, 40, 1],
    ['horizontal', 'ltr', undefined, 0, 40, 0.25],
    ['horizontal', 'ltr', undefined, 160, 40, 2.25],
  ] as const)(
    'selects the nearest mark on a %s %s track with largeStep=%s at (%s, %s)',
    (orientation, dir, largeStep, x, y, expected) => {
      const onChange = jest.fn();
      const onChangeEnd = jest.fn();
      const { container } = render(
        <DirectionProvider initialDirection={dir} detectDirection={false}>
          <Slider
            domain={[-0.75, 7.25]}
            min={0.25}
            max={2.25}
            orientation={orientation}
            restrictToMarks
            largeStep={largeStep}
            marks={[0, 0.25, 1, 1.25, 2.25, 4].map((value) => ({ value }))}
            scale={(value) => value * 10}
            labelAlwaysOn
            onChange={onChange}
            onChangeEnd={onChangeEnd}
          />
        </DirectionProvider>
      );
      clickTrack(container, x, y);
      expect(onChange).toHaveBeenLastCalledWith(expected);
      expect(onChangeEnd).toHaveBeenLastCalledWith(expected);
      expectInputValue(String(expected * 10), container);
      expect(screen.getByText(String(expected * 10))).toBeInTheDocument();
    }
  );

  it.each([undefined, 2.25])(
    'keeps ordinary drag and arrow precision independent of largeStep=%s',
    (largeStep) => {
      const onChange = jest.fn();
      const { container } = render(
        <Slider
          defaultValue={0.25}
          max={4}
          largeStep={largeStep}
          labelAlwaysOn
          onChange={onChange}
        />
      );
      fireEvent.keyDown(screen.getByRole('slider'), { key: 'ArrowUp' });
      clickTrack(container, 80, 40);
      expect(onChange.mock.calls).toEqual([[1], [2]]);
      expectInputValue('2', container);
      expect(screen.getByText('2')).toBeInTheDocument();
    }
  );

  it('retains the fractional offset of a large keyboard step on the next plain arrow', () => {
    const { container } = render(<Slider defaultValue={1} step={1} largeStep={0.25} />);
    const thumb = screen.getByRole('slider');
    fireEvent.keyDown(thumb, { key: 'PageUp' });
    expectInputValue('1.25', container);
    fireEvent.keyDown(thumb, { key: 'ArrowUp' });
    expectInputValue('2.25', container);
  });

  it('uses ordinary arrow precision after a controlled value replaces the keyboard result', () => {
    const onChange = jest.fn();
    const view = (value: number) => <Slider value={value} largeStep={0.25} onChange={onChange} />;
    const { rerender } = render(view(1));
    fireEvent.keyDown(screen.getByRole('slider'), { key: 'PageUp' });
    expect(onChange).toHaveBeenLastCalledWith(1.25);
    rerender(view(1.25));
    rerender(view(4));
    rerender(view(1.25));
    fireEvent.keyDown(screen.getByRole('slider'), { key: 'ArrowUp' });
    expect(onChange).toHaveBeenLastCalledWith(2);
  });

  it.each([
    [0, 4 / 3, 0.1, 1.1, 'ArrowRight', 1.2],
    [0, 4 / 3, 0.1, 1.3, 'ArrowRight', 4 / 3],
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
    const { container, unmount } = render(<Slider defaultValue={5} step={1} precision={2} />);
    await pressArrow('right');
    expectInputValue('6', container);

    unmount();
    const { container: container2 } = render(
      <Slider defaultValue={5.12} step={0.1} precision={3} />
    );
    await userEvent.type(screen.getByRole('slider'), '{arrowright}');
    expectInputValue('5.22', container2);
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

  it('sets contrast color for light colors when autoContrast is enabled', () => {
    const { container } = render(<Slider {...defaultProps} color="yellow" />, {
      autoContrast: true,
    });
    expect(container.querySelector('.mantine-Slider-root')).toHaveStyle({
      '--slider-contrast-color': 'var(--mantine-color-yellow-contrast)',
    });
  });

  it('keeps white contrast color when autoContrast is disabled on the component', () => {
    const { container } = render(<Slider {...defaultProps} color="yellow" autoContrast={false} />, {
      autoContrast: true,
    });
    expect(container.querySelector('.mantine-Slider-root')).toHaveStyle({
      '--slider-contrast-color': 'var(--mantine-color-white)',
    });
  });
});
