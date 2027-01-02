import { fireEvent } from '@testing-library/react';
import { render, screen, tests, userEvent } from '@mantine-tests/core';
import { AngleSlider, AngleSliderProps, AngleSliderStylesNames } from './AngleSlider';

const defaultProps: AngleSliderProps = {
  withLabel: true,
  marks: [{ value: 0, label: 'test-mark' }],
};

const getSlider = () => screen.getByRole('slider');
const getValue = () => getSlider().getAttribute('aria-valuenow');

const restrictedProps: AngleSliderProps = {
  marks: [{ value: 0 }, { value: 90 }, { value: 180 }],
  restrictToMarks: true,
};

function mockRect(element: HTMLElement) {
  element.getBoundingClientRect = () =>
    ({ left: 0, top: 0, width: 200, height: 200, right: 200, bottom: 200, x: 0, y: 0 }) as DOMRect;
}

function pointAt(degree: number) {
  const radians = (degree * Math.PI) / 180;
  return { clientX: 100 + 90 * Math.sin(radians), clientY: 100 - 90 * Math.cos(radians) };
}

describe('@mantine/core/AngleSlider', () => {
  tests.axe([<AngleSlider {...defaultProps} aria-label="Test label" />]);

  tests.itSupportsSystemProps<AngleSliderProps, AngleSliderStylesNames>({
    component: AngleSlider,
    props: defaultProps,
    varsResolver: true,
    displayName: '@mantine/core/AngleSlider',
    stylesApiSelectors: ['root', 'thumb', 'label', 'mark', 'marks'],
  });

  it('renders hidden input with correct name', () => {
    const { container } = render(<AngleSlider {...defaultProps} value={120} name="test-name" />);
    const input = container.querySelector('input[type="hidden"]');
    expect(input).toHaveAttribute('name', 'test-name');
    expect(input).toHaveAttribute('value', '120');
  });

  it('changes value with arrow keys', () => {
    render(<AngleSlider defaultValue={10} aria-label="angle" />);

    fireEvent.keyDown(getSlider(), { key: 'ArrowRight' });
    expect(getValue()).toBe('11');

    fireEvent.keyDown(getSlider(), { key: 'ArrowDown' });
    expect(getValue()).toBe('10');
  });

  it('wraps around on the value grid defined by step', () => {
    render(<AngleSlider defaultValue={0} step={5} aria-label="angle" />);

    fireEvent.keyDown(getSlider(), { key: 'ArrowLeft' });
    expect(getValue()).toBe('355');

    fireEvent.keyDown(getSlider(), { key: 'ArrowRight' });
    expect(getValue()).toBe('0');
  });

  it('sets value to 0 with Home and to the largest value on the grid with End', () => {
    render(<AngleSlider defaultValue={100} step={5} aria-label="angle" />);

    fireEvent.keyDown(getSlider(), { key: 'End' });
    expect(getValue()).toBe('355');

    fireEvent.keyDown(getSlider(), { key: 'Home' });
    expect(getValue()).toBe('0');
  });

  it('uses largeStep for PageUp/PageDown and Shift + Arrow keys', () => {
    render(<AngleSlider defaultValue={100} aria-label="angle" />);

    fireEvent.keyDown(getSlider(), { key: 'PageUp' });
    expect(getValue()).toBe('110');

    fireEvent.keyDown(getSlider(), { key: 'PageDown' });
    expect(getValue()).toBe('100');

    fireEvent.keyDown(getSlider(), { key: 'ArrowRight', shiftKey: true });
    expect(getValue()).toBe('110');
  });

  it('supports largeStep prop', () => {
    render(<AngleSlider defaultValue={100} largeStep={45} aria-label="angle" />);

    fireEvent.keyDown(getSlider(), { key: 'PageUp' });
    expect(getValue()).toBe('145');
  });

  it('does not call onChangeEnd for keys that do not change the value', () => {
    const onChangeEnd = jest.fn();
    render(<AngleSlider defaultValue={10} onChangeEnd={onChangeEnd} aria-label="angle" />);

    fireEvent.keyDown(getSlider(), { key: 'Tab' });
    fireEvent.keyDown(getSlider(), { key: 'a' });
    expect(onChangeEnd).not.toHaveBeenCalled();

    fireEvent.keyDown(getSlider(), { key: 'ArrowRight' });
    expect(onChangeEnd).toHaveBeenCalledWith(11);
  });

  it('moves between marks with arrow keys when restrictToMarks is set', () => {
    render(
      <AngleSlider
        defaultValue={0}
        restrictToMarks
        marks={[{ value: 0 }, { value: 45 }, { value: 90 }]}
        aria-label="angle"
      />
    );

    fireEvent.keyDown(getSlider(), { key: 'ArrowRight' });
    expect(getValue()).toBe('45');

    fireEvent.keyDown(getSlider(), { key: 'ArrowRight' });
    expect(getValue()).toBe('90');

    fireEvent.keyDown(getSlider(), { key: 'ArrowRight' });
    expect(getValue()).toBe('0');

    fireEvent.keyDown(getSlider(), { key: 'ArrowLeft' });
    expect(getValue()).toBe('90');
  });

  it('snaps to the closest mark when the value is not a mark and restrictToMarks is set', () => {
    render(
      <AngleSlider
        defaultValue={80}
        restrictToMarks
        marks={[{ value: 0 }, { value: 45 }, { value: 90 }]}
        aria-label="angle"
      />
    );

    fireEvent.keyDown(getSlider(), { key: 'ArrowRight' });
    expect(getValue()).toBe('90');
  });

  it('sets aria-valuetext based on formatLabel and mark labels', () => {
    const { rerender } = render(
      <AngleSlider defaultValue={45} formatLabel={(value) => `${value} degrees`} aria-label="a" />
    );
    expect(getSlider()).toHaveAttribute('aria-valuetext', '45 degrees');

    rerender(
      <AngleSlider defaultValue={45} marks={[{ value: 45, label: 'North' }]} aria-label="a" />
    );
    expect(getSlider()).toHaveAttribute('aria-valuetext', 'North');
  });

  it('does not set aria-valuetext when formatLabel returns a non-text node', () => {
    render(
      <AngleSlider
        defaultValue={45}
        formatLabel={(value) => <span>{value}°</span>}
        aria-label="a"
      />
    );
    expect(getSlider()).not.toHaveAttribute('aria-valuetext');
  });

  it('associates external labels and instructions with the focused slider', async () => {
    render(
      <>
        <span id="object">Antenna</span>
        <span id="field">bearing</span>
        <span id="help">Measured clockwise from north.</span>
        <AngleSlider
          withLabel={false}
          defaultValue={45}
          aria-labelledby="object field"
          aria-describedby="help"
        />
      </>
    );

    await userEvent.tab();
    const slider = screen.getByRole('slider', { name: 'Antenna bearing' });
    expect(slider).toHaveFocus();
    expect(slider).toHaveAttribute('aria-valuetext', '45°');
    expect(slider).toHaveAccessibleDescription('Measured clockwise from north.');
    await userEvent.keyboard('{ArrowRight}');
    expect(slider).toHaveAttribute('aria-valuenow', '46');
    expect(slider).toHaveAttribute('aria-valuetext', '46°');
    expect(slider).toHaveAccessibleName('Antenna bearing');
    expect(slider).toHaveAccessibleDescription('Measured clockwise from north.');
  });

  it('uses degrees between named marks and restores the name on wrap', async () => {
    render(
      <AngleSlider
        aria-label="Bearing"
        defaultValue={0}
        step={0.5}
        marks={[{ value: 0, label: 'North' }]}
      />
    );
    await userEvent.tab();
    await userEvent.keyboard('{ArrowLeft}');
    expect(getSlider()).toHaveAttribute('aria-valuetext', '359.5°');
    await userEvent.keyboard('{ArrowRight}');
    expect(getSlider()).toHaveAttribute('aria-valuetext', 'North');
  });

  it('does not add degrees to overridden thumb values or out-of-range angles', () => {
    const { rerender } = render(
      <AngleSlider value={90} attributes={{ thumb: { 'aria-valuenow': 25 } }} />
    );
    expect(getSlider()).not.toHaveAttribute('aria-valuetext');
    rerender(<AngleSlider value={360} />);
    expect(getSlider()).not.toHaveAttribute('aria-valuetext');
    rerender(<AngleSlider value={90} disabled withLabel={false} />);
    expect(getSlider()).toHaveAttribute('aria-valuetext', '90°');
  });

  it('preserves thumb overrides for the name, description and value text', () => {
    render(
      <>
        <span id="name">Compass</span>
        <span id="help">From north</span>
        <AngleSlider
          aria-labelledby="name"
          aria-valuetext="Zero"
          attributes={{
            thumb: {
              'aria-label': 'Bearing',
              'aria-describedby': 'help',
              'aria-valuetext': 'North',
            },
          }}
        />
      </>
    );

    expect(getSlider()).toHaveAccessibleName('Bearing');
    expect(getSlider()).toHaveAccessibleDescription('From north');
    expect(getSlider()).toHaveAttribute('aria-valuetext', 'North');
  });

  it('includes reachable marks beyond the step grid in the accessible range', async () => {
    const { container } = render(
      <AngleSlider
        name="wind"
        aria-label="Wind direction"
        defaultValue={90}
        step={120}
        restrictToMarks
        marks={[
          { value: 0, label: 'North' },
          { value: 90, label: 'East' },
          { value: 180, label: 'South' },
          { value: 270, label: 'West' },
        ]}
      />
    );

    const slider = getSlider();
    expect(slider).toHaveAttribute('aria-valuemin', '0');
    expect(slider).toHaveAttribute('aria-valuemax', '270');
    slider.focus();
    await userEvent.keyboard('{ArrowRight}{PageUp}');
    expect(slider).toHaveAttribute('aria-valuenow', '270');
    expect(slider).toHaveAttribute('aria-valuetext', 'West');
    expect(container.querySelector('input[name="wind"]')).toHaveValue('270');
  });

  it('includes the controlled value until a new value is accepted', () => {
    const props = {
      'aria-label': 'Bearing',
      'aria-valuetext': 'Custom bearing',
      restrictToMarks: true,
      step: 120,
      marks: [{ value: 330 }, { value: 45 }, { value: 210 }],
    };
    const onChange = jest.fn();
    const { rerender } = render(<AngleSlider {...props} value={357} onChange={onChange} />);
    fireEvent.keyDown(getSlider(), { key: 'End' });
    expect(onChange).toHaveBeenCalledWith(210);
    expect(getSlider()).toHaveAttribute('aria-valuenow', '357');
    expect(getSlider()).toHaveAttribute('aria-valuetext', 'Custom bearing');
    expect(getSlider()).toHaveAttribute('aria-valuemin', '45');
    expect(getSlider()).toHaveAttribute('aria-valuemax', '357');

    rerender(<AngleSlider {...props} value={210} onChange={onChange} />);
    expect(getSlider()).toHaveAttribute('aria-valuemax', '330');
    expect(getSlider()).toHaveAttribute('aria-valuenow', '210');
  });

  it('sets aria-valuemax to the largest value on the grid', () => {
    const { rerender } = render(<AngleSlider aria-label="a" />);
    expect(getSlider()).toHaveAttribute('aria-valuemax', '359');

    rerender(<AngleSlider step={10} aria-label="a" />);
    expect(getSlider()).toHaveAttribute('aria-valuemax', '350');
  });

  it('supports disabled prop', () => {
    const onChange = jest.fn();
    const { container } = render(
      <AngleSlider defaultValue={10} disabled onChange={onChange} aria-label="angle" />
    );

    expect(container.querySelector('.mantine-AngleSlider-root')).toHaveAttribute('data-disabled');
    expect(getSlider()).toHaveAttribute('tabindex', '-1');
    expect(getSlider()).toHaveAttribute('aria-disabled', 'true');

    fireEvent.keyDown(getSlider(), { key: 'ArrowRight' });
    expect(getValue()).toBe('10');
    expect(onChange).not.toHaveBeenCalled();
  });

  it('supports readOnly prop', () => {
    const onChange = jest.fn();
    const { container } = render(
      <AngleSlider defaultValue={10} readOnly onChange={onChange} aria-label="angle" />
    );

    expect(container.querySelector('.mantine-AngleSlider-root')).toHaveAttribute('data-read-only');
    expect(getSlider()).toHaveAttribute('tabindex', '0');
    expect(getSlider()).toHaveAttribute('aria-readonly', 'true');
    expect(getSlider()).not.toHaveAttribute('aria-disabled');

    fireEvent.keyDown(getSlider(), { key: 'ArrowRight' });
    expect(getValue()).toBe('10');
    expect(onChange).not.toHaveBeenCalled();
  });

  it('rounds pointer value to the nearest step', () => {
    const onChange = jest.fn();
    const { container } = render(<AngleSlider step={15} onChange={onChange} />);
    const root = container.querySelector<HTMLElement>('.mantine-AngleSlider-root')!;
    mockRect(root);

    fireEvent.mouseDown(root, pointAt(20));
    fireEvent.mouseUp(document, pointAt(20));
    expect(onChange).toHaveBeenLastCalledWith(15);
  });

  it('wraps keyboard values for steps that do not divide 360', () => {
    const onChange = jest.fn();
    const { rerender } = render(<AngleSlider value={357} step={7} onChange={onChange} />);
    const slider = screen.getByRole('slider');

    fireEvent.keyDown(slider, { key: 'ArrowRight' });
    expect(onChange).toHaveBeenLastCalledWith(0);

    rerender(<AngleSlider value={0} step={7} onChange={onChange} />);
    fireEvent.keyDown(slider, { key: 'ArrowLeft' });
    expect(onChange).toHaveBeenLastCalledWith(357);
  });

  it('sets aria-disabled when disabled', () => {
    render(<AngleSlider {...defaultProps} disabled />);
    expect(screen.getByRole('slider')).toHaveAttribute('aria-disabled', 'true');
  });

  it('does not call onChange and onChangeEnd when focus is moved with Tab', async () => {
    const onChange = jest.fn();
    const onChangeEnd = jest.fn();
    render(<AngleSlider defaultValue={50} onChange={onChange} onChangeEnd={onChangeEnd} />);

    await userEvent.tab();
    expect(screen.getByRole('slider')).toHaveFocus();
    await userEvent.tab();
    expect(screen.getByRole('slider')).not.toHaveFocus();

    expect(onChange).not.toHaveBeenCalled();
    expect(onChangeEnd).not.toHaveBeenCalled();
  });

  it('does not change value when focus is moved with Tab and restrictToMarks is set', async () => {
    const onChange = jest.fn();
    const onChangeEnd = jest.fn();
    render(
      <AngleSlider
        {...restrictedProps}
        defaultValue={50}
        onChange={onChange}
        onChangeEnd={onChangeEnd}
      />
    );

    await userEvent.tab();
    await userEvent.tab();

    expect(screen.getByRole('slider')).toHaveAttribute('aria-valuenow', '50');
    expect(onChange).not.toHaveBeenCalled();
    expect(onChangeEnd).not.toHaveBeenCalled();
  });

  it.each(['{Shift}', 'a'])('does not call onChange and onChangeEnd on %s key', async (key) => {
    const onChange = jest.fn();
    const onChangeEnd = jest.fn();
    render(<AngleSlider defaultValue={50} onChange={onChange} onChangeEnd={onChangeEnd} />);

    await userEvent.tab();
    await userEvent.keyboard(key);

    expect(onChange).not.toHaveBeenCalled();
    expect(onChangeEnd).not.toHaveBeenCalled();
  });

  it.each(['Home', 'End'])('prevents default behavior of %s key', (key) => {
    render(<AngleSlider defaultValue={50} />);
    expect(fireEvent.keyDown(screen.getByRole('slider'), { key })).toBe(false);
  });

  it.each([
    { key: 'ArrowRight', defaultValue: 50, expected: 60 },
    { key: 'ArrowUp', defaultValue: 50, expected: 60 },
    { key: 'ArrowLeft', defaultValue: 50, expected: 40 },
    { key: 'ArrowDown', defaultValue: 50, expected: 40 },
    { key: 'ArrowRight', defaultValue: 359, expected: 0 },
    { key: 'ArrowLeft', defaultValue: 0, expected: 350 },
    { key: 'Home', defaultValue: 50, expected: 0 },
    { key: 'End', defaultValue: 50, expected: 350 },
  ])(
    'changes value from $defaultValue to $expected on $key key',
    async ({ key, defaultValue, expected }) => {
      const onChange = jest.fn();
      const onChangeEnd = jest.fn();
      render(
        <AngleSlider
          step={10}
          defaultValue={defaultValue}
          onChange={onChange}
          onChangeEnd={onChangeEnd}
        />
      );

      await userEvent.tab();
      await userEvent.keyboard(`{${key}}`);

      expect(screen.getByRole('slider')).toHaveAttribute('aria-valuenow', `${expected}`);
      expect(onChange.mock.calls).toEqual([[expected]]);
      expect(onChangeEnd.mock.calls).toEqual([[expected]]);
    }
  );

  it.each([
    { key: 'ArrowRight', defaultValue: 90, expected: 180 },
    { key: 'ArrowUp', defaultValue: 90, expected: 180 },
    { key: 'ArrowLeft', defaultValue: 90, expected: 0 },
    { key: 'ArrowDown', defaultValue: 90, expected: 0 },
    { key: 'ArrowRight', defaultValue: 180, expected: 0 },
    { key: 'ArrowLeft', defaultValue: 0, expected: 180 },
    { key: 'Home', defaultValue: 90, expected: 0 },
    { key: 'End', defaultValue: 90, expected: 180 },
  ])(
    'changes value from $defaultValue to $expected on $key key when restrictToMarks is set',
    async ({ key, defaultValue, expected }) => {
      const onChange = jest.fn();
      const onChangeEnd = jest.fn();
      render(
        <AngleSlider
          {...restrictedProps}
          defaultValue={defaultValue}
          onChange={onChange}
          onChangeEnd={onChangeEnd}
        />
      );

      await userEvent.tab();
      await userEvent.keyboard(`{${key}}`);

      expect(screen.getByRole('slider')).toHaveAttribute('aria-valuenow', `${expected}`);
      expect(onChange.mock.calls).toEqual([[expected]]);
      expect(onChangeEnd.mock.calls).toEqual([[expected]]);
    }
  );
});
