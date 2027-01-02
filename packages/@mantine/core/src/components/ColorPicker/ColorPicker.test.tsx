import { useState } from 'react';
import { act } from '@testing-library/react';
import { FormMode, useForm, UseFormReturnType } from '@mantine/form';
import { render, screen, tests, userEvent } from '@mantine-tests/core';
import { DEFAULT_THEME } from '../../core';
import { ColorPicker, ColorPickerProps, ColorPickerStylesNames } from './ColorPicker';

const defaultProps: ColorPickerProps = {
  format: 'rgba',
  swatches: ['#fff'],
};

describe('@mantine/core/ColorPicker', () => {
  tests.axe([
    <ColorPicker
      {...defaultProps}
      format="rgba"
      saturationLabel="Saturation"
      alphaLabel="Alpha"
      hueLabel="Hue"
      key="1"
    />,
  ]);

  tests.itSupportsSystemProps<ColorPickerProps, ColorPickerStylesNames>({
    component: ColorPicker,
    props: defaultProps,
    varsResolver: true,
    displayName: '@mantine/core/ColorPicker',
    stylesApiSelectors: [
      'wrapper',
      'preview',
      'body',
      'sliders',
      'swatches',
      'swatch',
      'saturation',
      'saturationOverlay',
      'slider',
      'thumb',
    ],
  });

  it('renders swatches based on swatches prop', () => {
    const { rerender, container } = render(<ColorPicker swatches={['#fff']} />);
    expect(container.querySelector('.mantine-ColorPicker-swatches')).toBeInTheDocument();

    rerender(<ColorPicker />);
    expect(container.querySelector('.mantine-ColorPicker-swatches')).not.toBeInTheDocument();
  });

  it('renders AlphaSlider based on format prop', () => {
    const { rerender, container } = render(<ColorPicker format="rgba" />);
    expect(container.querySelector('[data-alpha]')).toBeInTheDocument();

    rerender(<ColorPicker format="hex" />);
    expect(container.querySelector('[data-alpha]')).not.toBeInTheDocument();
  });

  it('renders picker based on withPicker prop', () => {
    const { rerender, container } = render(<ColorPicker withPicker />);
    expect(container.querySelector('.mantine-ColorPicker-saturation')).toBeInTheDocument();

    rerender(<ColorPicker withPicker={false} />);
    expect(container.querySelector('.mantine-ColorPicker-saturation')).not.toBeInTheDocument();
  });

  it('calls onChangeEnd when swatch is clicked', async () => {
    const spy = jest.fn();
    const { container } = render(
      <ColorPicker onChangeEnd={spy} format="hex" swatches={['#ffffff', '#000000']} />
    );
    await userEvent.click(container.querySelectorAll('.mantine-ColorSwatch-root')[0]);
    expect(spy).toHaveBeenCalledWith('#ffffff');
  });

  it('calls onColorSwatchClick when swatch is clicked', async () => {
    const spy = jest.fn();
    const { container } = render(
      <ColorPicker onColorSwatchClick={spy} format="hex" swatches={['#ffffff', '#000000']} />
    );
    await userEvent.click(container.querySelectorAll('.mantine-ColorSwatch-root')[0]);
    expect(spy).toHaveBeenCalledWith('#ffffff');
  });

  it('sets radius css variable', () => {
    const { container, rerender } = render(<ColorPicker />);
    const getWrapper = () => container.querySelector('.mantine-ColorPicker-wrapper') as HTMLElement;
    expect(getWrapper().style.getPropertyValue('--cp-radius')).toBe(
      'var(--mantine-radius-default)'
    );

    rerender(<ColorPicker radius="xl" />);
    expect(getWrapper().style.getPropertyValue('--cp-radius')).toBe('var(--mantine-radius-xl)');

    rerender(<ColorPicker radius={4} />);
    expect(getWrapper().style.getPropertyValue('--cp-radius')).toBe(
      'calc(0.25rem * var(--mantine-scale))'
    );
  });

  it('displays 10 swatches per row by default', () => {
    const { container } = render(<ColorPicker swatches={['#ffffff']} />);
    const wrapper = container.querySelector('.mantine-ColorPicker-wrapper') as HTMLElement;
    expect(wrapper.style.getPropertyValue('--cp-swatch-size')).toBe('10%');
  });

  it('renders hidden input with given name and value', () => {
    const { container } = render(
      <ColorPicker name="color" value="#ff0000" format="hex" withPicker={false} />
    );
    const input = container.querySelector('input[name="color"]') as HTMLInputElement;
    expect(input).toBeInTheDocument();
    expect(input.value).toBe('#ff0000');
  });

  const labels = { saturationLabel: 'Saturation', hueLabel: 'Hue', alphaLabel: 'Alpha' };

  it('converts a default palette swatch to the requested format and updates the picker', async () => {
    const blue = DEFAULT_THEME.colors.blue[6];
    const onChangeEnd = jest.fn();
    const onColorSwatchClick = jest.fn();
    render(
      <ColorPicker
        {...labels}
        swatches={[blue]}
        onChangeEnd={onChangeEnd}
        onColorSwatchClick={onColorSwatchClick}
      />
    );

    await userEvent.click(screen.getByRole('button', { name: blue }));
    expect(onChangeEnd).toHaveBeenLastCalledWith('#0074e0');
    expect(onColorSwatchClick).toHaveBeenLastCalledWith('#0074e0');
    expect(screen.getByRole('slider', { name: 'Hue' })).toHaveAttribute('aria-valuetext', '209°');
  });

  it('follows controlled OKLCH values including alpha', () => {
    const { rerender } = render(<ColorPicker {...labels} value="#fff" format="rgba" />);
    rerender(<ColorPicker {...labels} value="oklch(40% 0 none / 25%)" format="rgba" />);
    expect(screen.getByRole('slider', { name: 'Saturation' })).toHaveAttribute(
      'aria-valuetext',
      'rgba(72, 72, 72, 0.25)'
    );
  });

  it('changes hue with arrow, Home and End keys', async () => {
    const onChange = jest.fn();
    const onChangeEnd = jest.fn();
    render(
      <ColorPicker
        {...labels}
        format="hsla"
        defaultValue="hsla(0, 100%, 50%, 1)"
        onChange={onChange}
        onChangeEnd={onChangeEnd}
      />
    );

    const hue = screen.getByRole('slider', { name: 'Hue' });
    hue.focus();
    await userEvent.keyboard('{ArrowRight}');
    expect(onChange).toHaveBeenLastCalledWith('hsla(18, 100%, 50%, 1)');
    expect(onChangeEnd).toHaveBeenLastCalledWith('hsla(18, 100%, 50%, 1)');

    await userEvent.keyboard('{End}');
    expect(onChangeEnd).toHaveBeenLastCalledWith('hsla(360, 100%, 50%, 1)');

    await userEvent.keyboard('{Home}');
    expect(onChangeEnd).toHaveBeenLastCalledWith('hsla(0, 100%, 50%, 1)');
  });

  it('changes alpha with arrow, Home and End keys', async () => {
    const onChangeEnd = jest.fn();
    render(
      <ColorPicker
        {...labels}
        format="hsla"
        defaultValue="hsla(0, 100%, 50%, 0.5)"
        onChangeEnd={onChangeEnd}
      />
    );

    const alpha = screen.getByRole('slider', { name: 'Alpha' });
    alpha.focus();
    await userEvent.keyboard('{ArrowLeft}');
    expect(onChangeEnd).toHaveBeenLastCalledWith('hsla(0, 100%, 50%, 0.45)');

    await userEvent.keyboard('{Home}');
    expect(onChangeEnd).toHaveBeenLastCalledWith('hsla(0, 100%, 50%, 0)');

    await userEvent.keyboard('{End}');
    expect(onChangeEnd).toHaveBeenLastCalledWith('hsla(0, 100%, 50%, 1)');
  });

  it('changes saturation and brightness with arrow, Home and End keys', async () => {
    const onChangeEnd = jest.fn();
    render(
      <ColorPicker {...labels} format="hex" defaultValue="#808080" onChangeEnd={onChangeEnd} />
    );

    const saturation = screen.getByRole('slider', { name: 'Saturation' });
    saturation.focus();
    await userEvent.keyboard('{ArrowUp}');
    expect(onChangeEnd).toHaveBeenCalledTimes(1);
    const afterUp = onChangeEnd.mock.calls[0][0];
    expect(afterUp).not.toBe('#808080');

    await userEvent.keyboard('{End}');
    expect(saturation).toHaveAttribute('aria-valuenow', '100');

    await userEvent.keyboard('{Home}');
    expect(saturation).toHaveAttribute('aria-valuenow', '0');
  });

  it('exposes readable slider values to assistive technology', () => {
    render(<ColorPicker {...labels} format="rgba" defaultValue="rgba(0, 150, 255, 0.426)" />);

    const saturation = screen.getByRole('slider', { name: 'Saturation' });
    expect(saturation).toHaveAttribute('aria-valuenow', '100');
    expect(saturation).toHaveAttribute('aria-valuemin', '0');
    expect(saturation).toHaveAttribute('aria-valuemax', '100');

    const hueText = screen.getByRole('slider', { name: 'Hue' }).getAttribute('aria-valuetext');
    expect(hueText).toMatch(/^\d+°$/);
    expect(screen.getByRole('slider', { name: 'Alpha' })).toHaveAttribute('aria-valuetext', '43%');
  });

  describe('picker state follows the resolved value', () => {
    const getHue = () => screen.getByRole('slider', { name: 'Hue' });
    const swatches = ['#00ff00', '#0000ff'];

    it.each<FormMode>(['uncontrolled', 'controlled'])(
      'moves the picker after swatch click and form.reset() in %s form mode',
      async (mode) => {
        let form!: UseFormReturnType<{ color: string }>;

        function Wrapper() {
          form = useForm({ mode, initialValues: { color: '#ff0000' } });
          return (
            <ColorPicker
              format="hex"
              hueLabel="Hue"
              swatches={swatches}
              {...form.getInputProps('color')}
            />
          );
        }

        render(<Wrapper />);
        expect(getHue()).toHaveAttribute('aria-valuenow', '0');

        await userEvent.click(screen.getByRole('button', { name: '#00ff00' }));
        expect(form.getValues().color).toBe('#00ff00');
        expect(getHue()).toHaveAttribute('aria-valuenow', '120');

        act(() => form.reset());
        expect(getHue()).toHaveAttribute('aria-valuenow', '0');

        act(() => form.setFieldValue('color', '#0000ff'));
        expect(getHue()).toHaveAttribute('aria-valuenow', '240');
      }
    );

    it('follows the last of two form writes in the same handler', async () => {
      let form!: UseFormReturnType<{ color: string }>;

      function Wrapper() {
        form = useForm({ initialValues: { color: '#ff0000' } });
        return (
          <ColorPicker
            format="hex"
            hueLabel="Hue"
            swatches={swatches}
            {...form.getInputProps('color')}
          />
        );
      }

      render(<Wrapper />);
      await userEvent.click(screen.getByRole('button', { name: '#00ff00' }));
      expect(getHue()).toHaveAttribute('aria-valuenow', '120');
      act(() => {
        form.setFieldValue('color', '#0000ff');
        form.reset();
      });
      expect(form.getValues().color).toBe('#ff0000');
      expect(getHue()).toHaveAttribute('aria-valuenow', '0');
    });

    it('keeps picker state in sync for non-form controlled and uncontrolled callers', async () => {
      function Controlled() {
        const [value, setValue] = useState('#ff0000');
        return (
          <>
            <ColorPicker
              format="hex"
              hueLabel="Hue"
              swatches={swatches}
              value={value}
              onChange={setValue}
            />
            <button type="button" onClick={() => setValue('#ff0000')}>
              reset
            </button>
          </>
        );
      }

      const { unmount } = render(<Controlled />);
      await userEvent.click(screen.getByRole('button', { name: '#00ff00' }));
      expect(getHue()).toHaveAttribute('aria-valuenow', '120');
      await userEvent.click(screen.getByRole('button', { name: 'reset' }));
      expect(getHue()).toHaveAttribute('aria-valuenow', '0');
      unmount();

      const spy = jest.fn();
      render(
        <ColorPicker
          format="hex"
          hueLabel="Hue"
          swatches={swatches}
          defaultValue="#ff0000"
          onChange={spy}
        />
      );
      await userEvent.click(screen.getByRole('button', { name: '#0000ff' }));
      expect(spy).toHaveBeenLastCalledWith('#0000ff');
      expect(getHue()).toHaveAttribute('aria-valuenow', '240');
    });
  });
});
