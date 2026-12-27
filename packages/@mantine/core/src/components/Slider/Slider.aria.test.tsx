import { createRef } from 'react';
import { fireEvent } from '@testing-library/react';
import { render, screen, userEvent } from '@mantine-tests/core';
import { RangeSlider } from './RangeSlider/RangeSlider';
import { Slider } from './Slider/Slider';

function expectValues(thumb: HTMLElement, min: number, now: number, max: number) {
  expect(thumb).toHaveAttribute('aria-valuemin', String(min));
  expect(thumb).toHaveAttribute('aria-valuenow', String(now));
  expect(thumb).toHaveAttribute('aria-valuemax', String(max));
}

describe('@mantine/core/Slider thumb values', () => {
  it('keeps the disabled value discoverable without adding a Tab stop', async () => {
    const ref = createRef<HTMLDivElement>();
    const onChange = jest.fn();
    const view = (disabled: boolean) => (
      <>
        <button type="button">Before</button>
        <span id="name">Balance</span>
        <span id="help">Left to right</span>
        <Slider
          disabled={disabled}
          defaultValue={5}
          max={10}
          onChange={onChange}
          scale={(value) => value * 10}
          thumbValueText={(value) => `${value}%`}
          thumbProps={{ ref, 'aria-labelledby': 'name', 'aria-describedby': 'help' }}
        />
        <button type="button">After</button>
      </>
    );
    const { rerender } = render(view(true));
    const thumb = ref.current;
    const slider = screen.getByRole('slider', { name: 'Balance' });
    expectValues(slider, 0, 50, 100);
    expect(slider).toHaveAttribute('aria-valuetext', '50%');
    expect(slider).toHaveAccessibleDescription('Left to right');
    expect(slider).toHaveAttribute('aria-disabled', 'true');
    slider.focus();
    expect(slider).not.toHaveFocus();
    screen.getByText('Before').focus();
    await userEvent.tab();
    expect(screen.getByText('After')).toHaveFocus();
    expect(onChange).not.toHaveBeenCalled();

    rerender(view(false));
    expect(screen.getByRole('slider')).toBe(thumb);
    await userEvent.tab({ shift: true });
    expect(thumb).toHaveFocus();
    await userEvent.keyboard('{ArrowRight}');
    expect(onChange.mock.calls).toEqual([[6]]);
    await userEvent.tab();
    rerender(view(true));
    expect(ref.current).toBe(thumb);
    expectValues(screen.getByRole('slider', { name: 'Balance' }), 0, 60, 100);
  });

  it('exposes both disabled endpoints in order when thumb content is hidden', () => {
    render(
      <RangeSlider
        disabled
        orientation="vertical"
        minRange={0}
        defaultValue={[25, 75]}
        thumbFromLabel="Saved minimum"
        thumbToLabel="Saved maximum"
        thumbProps={() => ({ style: { display: 'none' } })}
        thumbChildren={<button type="button">Edit</button>}
      />
    );
    const endpoints = screen.getAllByRole('slider');
    expect(endpoints).toHaveLength(2);
    expect(endpoints[0]).toHaveAccessibleName('Saved minimum');
    expect(endpoints[1]).toHaveAccessibleName('Saved maximum');
    expectValues(endpoints[0], 0, 25, 100);
    expectValues(endpoints[1], 0, 75, 100);
    endpoints.forEach((endpoint) => {
      expect(endpoint).toHaveAttribute('aria-disabled', 'true');
      expect(endpoint).toHaveAttribute('aria-orientation', 'vertical');
    });
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('scales selectable limits independently of the track and decorative marks', () => {
    const { container, rerender } = render(
      <Slider
        min={1}
        max={5}
        domain={[0, 10]}
        marks={[{ value: 2 }, { value: 4 }]}
        value={3}
        scale={(value) => value * 10}
        name="budget"
      />
    );
    const thumb = screen.getByRole('slider');
    expectValues(thumb, 10, 30, 50);
    expect(container.querySelector('input[name="budget"]')).toHaveValue('30');

    rerender(<Slider domain={[1, 5]} value={3} scale={(value) => -10 * value} />);
    expectValues(thumb, -50, -30, -10);
    rerender(<Slider domain={[1, 5]} value={7} scale={(value) => -10 * value} />);
    expectValues(thumb, -70, -70, -10);
  });

  it('includes hidden stops but excludes contextual marks and handles an empty selection', () => {
    const marks = [{ value: 10 }, { value: 8 }, { value: 2, hidden: true }, { value: 0 }];
    const { rerender } = render(
      <Slider min={1} domain={[0, 9]} restrictToMarks marks={marks} value={8} />
    );
    expectValues(screen.getByRole('slider'), 2, 8, 8);
    rerender(<Slider min={3} domain={[0, 7]} restrictToMarks marks={marks} value={5} />);
    expectValues(screen.getByRole('slider'), 5, 5, 5);
  });

  it('includes scaled interior stops in the accessible range of each thumb', () => {
    const props = {
      restrictToMarks: true,
      marks: [0, 3, 6, 9].map((value) => ({ value })),
      scale: (value: number) => (value - 3) ** 2,
    };
    const { rerender } = render(<Slider {...props} defaultValue={0} max={6} />);
    const thumb = screen.getByRole('slider');
    expectValues(thumb, 0, 9, 9);
    fireEvent.keyDown(thumb, { key: 'ArrowRight' });
    expectValues(thumb, 0, 0, 9);

    rerender(<RangeSlider {...props} defaultValue={[0, 9]} pushOnOverlap={false} />);
    const [from, to] = screen.getAllByRole('slider');
    expectValues(from, 0, 9, 9);
    expectValues(to, 0, 36, 36);
  });

  it('includes an interior extremum and avoids nonfinite limits', () => {
    const { rerender } = render(<Slider max={6} value={3} scale={(value) => (value - 3) ** 2} />);
    expectValues(screen.getByRole('slider'), 0, 0, 9);
    rerender(<Slider max={8} value={4} scale={Math.log2} />);
    expectValues(screen.getByRole('slider'), 2, 2, 2);
  });

  it('keeps Styles API thumb attributes last', () => {
    render(
      <Slider
        value={4}
        scale={(value) => value * 2}
        thumbProps={{ 'aria-valuemin': -1 }}
        attributes={{ thumb: { 'aria-valuemax': 300 } }}
      />
    );
    expectValues(screen.getByRole('slider'), 0, 8, 300);
  });
});

describe('@mantine/core/RangeSlider thumb values', () => {
  it('updates both scaled limits of the stationary thumb while changes and fields stay raw', () => {
    const onChange = jest.fn();
    const onChangeEnd = jest.fn();
    const { container } = render(
      <RangeSlider
        name="price"
        defaultValue={[3, 6]}
        max={10}
        minRange={2}
        maxRange={4}
        pushOnOverlap={false}
        scale={(value) => 2 ** value}
        onChange={onChange}
        onChangeEnd={onChangeEnd}
      />
    );
    const [from, to] = screen.getAllByRole('slider');
    expectValues(from, 4, 8, 16);
    expectValues(to, 32, 64, 128);
    fireEvent.keyDown(from, { key: 'ArrowRight' });
    expectValues(from, 4, 16, 16);
    expectValues(to, 64, 64, 256);
    expect(onChange).toHaveBeenLastCalledWith([4, 6]);
    expect(onChangeEnd).toHaveBeenLastCalledWith([4, 6]);
    expect(container.querySelector('input[name="price_from"]')).toHaveValue('4');
    expect(container.querySelector('input[name="price_to"]')).toHaveValue('6');
  });

  it('orders decreasing limits per thumb and allows pushing across the domain', () => {
    const view = (pushOnOverlap: boolean) => (
      <RangeSlider
        domain={[1, 9]}
        value={[3, 6]}
        minRange={1}
        maxRange={4}
        pushOnOverlap={pushOnOverlap}
        scale={(value) => -10 * value}
      />
    );
    const { rerender } = render(view(true));
    const [from, to] = screen.getAllByRole('slider');
    expectValues(from, -80, -30, -10);
    expectValues(to, -90, -60, -20);
    rerender(view(false));
    expectValues(from, -50, -30, -20);
    expectValues(to, -70, -60, -40);
  });

  it('includes an out-of-domain controlled value until the parent replaces it', () => {
    const view = (from: number) => (
      <RangeSlider domain={[2, 8]} value={[from, 6]} minRange={0} pushOnOverlap={false} />
    );
    const { rerender } = render(view(0));
    const [from, to] = screen.getAllByRole('slider');
    expectValues(from, 0, 0, 6);
    expectValues(to, 2, 6, 8);
    rerender(view(4));
    expectValues(from, 2, 4, 6);
    expectValues(to, 4, 6, 8);
  });

  it('preserves exact fractional endpoints independently of visible label precision', () => {
    const { rerender } = render(
      <RangeSlider
        domain={[0.125, 0.875]}
        value={[0.375, 0.5]}
        minRange={0.125}
        maxRange={0.125}
        precision={1}
        scale={(value) => value * 10}
        labelAlwaysOn
      />
    );
    const [from, to] = screen.getAllByRole('slider');
    expectValues(from, 1.25, 3.75, 7.5);
    expectValues(to, 2.5, 5, 8.75);
    expect(from).toHaveTextContent('3.8');
    rerender(
      <RangeSlider value={[0.7, 0.9]} minRange={0.1} maxRange={0.3} pushOnOverlap={false} />
    );
    expectValues(from, 0.6, 0.7, 0.8);
    expectValues(to, 0.8, 0.9, 1);
  });

  it('uses distinct eligible stops and recalculates neighbors when pushing is disabled', () => {
    const view = (pushOnOverlap: boolean, value: [number, number]) => (
      <RangeSlider
        min={10}
        domain={[0, 90]}
        value={value}
        restrictToMarks
        marks={[100, 80, 0, 20, 50, 80, 40, 20].map((v) => ({ value: v, hidden: v === 40 }))}
        scale={(v) => v / 10}
        pushOnOverlap={pushOnOverlap}
      />
    );
    const { rerender } = render(view(true, [40, 50]));
    const [from, to] = screen.getAllByRole('slider');
    expectValues(from, 2, 4, 5);
    expectValues(to, 4, 5, 8);
    rerender(view(false, [40, 50]));
    expectValues(from, 2, 4, 4);
    expectValues(to, 5, 5, 8);
    rerender(view(false, [20, 80]));
    expectValues(from, 2, 2, 5);
    expectValues(to, 4, 8, 8);
  });

  it('reports only the current values when no pair is possible', () => {
    const { rerender } = render(<RangeSlider value={[30, 60]} maxRange={5} />);
    const [from, to] = screen.getAllByRole('slider');
    expectValues(from, 30, 30, 30);
    expectValues(to, 60, 60, 60);
    rerender(
      <RangeSlider value={[30, 60]} restrictToMarks marks={[{ value: 40 }, { value: 40 }]} />
    );
    expectValues(from, 30, 30, 30);
    expectValues(to, 60, 60, 60);
  });

  it('uses raw ARIA numbers but keeps the formatter input for a nonfinite current', () => {
    render(
      <RangeSlider
        value={[0, 80]}
        scale={(value) => 1 / value}
        thumbValueText={(value) => String(value)}
      />
    );
    const [from] = screen.getAllByRole('slider');
    expectValues(from, 0, 0, 90);
    expect(from).toHaveAttribute('aria-valuetext', 'Infinity');
  });
});
