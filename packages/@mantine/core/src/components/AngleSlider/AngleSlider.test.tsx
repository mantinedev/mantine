import { fireEvent } from '@testing-library/react';
import { render, screen, tests, userEvent } from '@mantine-tests/core';
import { AngleSlider, AngleSliderProps, AngleSliderStylesNames } from './AngleSlider';

const defaultProps: AngleSliderProps = {
  withLabel: true,
  marks: [{ value: 0, label: 'test-mark' }],
};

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

  it('rounds pointer value to the nearest step', () => {
    const onChange = jest.fn();
    const { container } = render(<AngleSlider step={15} onChange={onChange} />);
    const root = container.querySelector<HTMLElement>('.mantine-AngleSlider-root')!;
    mockRect(root);

    fireEvent.mouseDown(root, pointAt(20));
    fireEvent.mouseUp(document, pointAt(20));
    expect(onChange).toHaveBeenLastCalledWith(15);
  });

  it('calls onChangeEnd with the closest mark value when restrictToMarks is set', () => {
    const onChange = jest.fn();
    const onChangeEnd = jest.fn();
    const { container } = render(
      <AngleSlider {...restrictedProps} onChange={onChange} onChangeEnd={onChangeEnd} />
    );
    const root = container.querySelector<HTMLElement>('.mantine-AngleSlider-root')!;
    mockRect(root);

    fireEvent.mouseDown(root, pointAt(100));
    fireEvent.mouseUp(document, pointAt(100));
    expect(onChange).toHaveBeenLastCalledWith(90);
    expect(onChangeEnd.mock.calls).toEqual([[90]]);
  });

  it('does not call onChange and onChangeEnd on pointer events when disabled', () => {
    const onChange = jest.fn();
    const onChangeEnd = jest.fn();
    const { container } = render(
      <AngleSlider disabled onChange={onChange} onChangeEnd={onChangeEnd} />
    );
    const root = container.querySelector<HTMLElement>('.mantine-AngleSlider-root')!;
    mockRect(root);

    fireEvent.mouseDown(root, pointAt(100));
    fireEvent.mouseUp(document, pointAt(100));
    expect(onChange).not.toHaveBeenCalled();
    expect(onChangeEnd).not.toHaveBeenCalled();
  });

  it('wraps keyboard values for steps that do not divide 360', () => {
    const onChange = jest.fn();
    const { rerender } = render(<AngleSlider value={357} step={7} onChange={onChange} />);
    const slider = screen.getByRole('slider');

    fireEvent.keyDown(slider, { key: 'ArrowRight' });
    expect(onChange).toHaveBeenLastCalledWith(0);

    rerender(
      <>
        <AngleSlider value={0} step={7} onChange={onChange} />
      </>
    );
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
    { key: 'End', defaultValue: 50, expected: 359 },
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
