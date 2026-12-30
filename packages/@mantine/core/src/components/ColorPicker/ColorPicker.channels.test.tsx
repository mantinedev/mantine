import { fireEvent } from '@testing-library/react';
import { render, screen, userEvent } from '@mantine-tests/core';
import { ColorPicker } from './ColorPicker';

describe('@mantine/core/ColorPicker channel names and values', () => {
  const labels = { saturationLabel: 'Saturation', hueLabel: 'Hue', alphaLabel: 'Opacity' };

  it('describes both arrow pairs on the two-dimensional slider', async () => {
    render(<ColorPicker format="rgba" defaultValue="#ff0000" />);
    const slider = screen.getByRole('slider', { name: 'Saturation and brightness' });
    await userEvent.tab();
    expect(slider).toHaveFocus();
    expect(slider).toHaveAttribute(
      'aria-description',
      'Left and Right adjust saturation. Up and Down adjust brightness.'
    );
    await userEvent.keyboard('{ArrowLeft}');
    expect(slider).toHaveAttribute('aria-valuenow', '95');
    expect(slider).toHaveAttribute('aria-valuetext', 'rgba(255, 13, 13, 1)');
    await userEvent.keyboard('{ArrowDown}');
    expect(slider).toHaveAttribute('aria-valuenow', '95');
    expect(slider).toHaveAttribute('aria-valuetext', 'rgba(242, 12, 12, 1)');
    expect(screen.getByRole('slider', { name: 'Hue' })).not.toHaveAttribute('aria-description');
    expect(screen.getByRole('slider', { name: 'Opacity' })).not.toHaveAttribute('aria-description');
  });

  it('yields to authored slider help, custom labels and parent-managed focus', () => {
    const { rerender } = render(<ColorPicker />);
    const slider = screen.getByRole('slider', { name: 'Saturation and brightness' });
    expect(slider).toHaveAttribute('aria-description');
    rerender(<ColorPicker attributes={{ saturation: { 'aria-description': 'Custom help' } }} />);
    expect(slider).toHaveAttribute('aria-description', 'Custom help');
    rerender(<ColorPicker attributes={{ saturation: { 'aria-describedby': 'help' } }} />);
    expect(slider).toHaveAttribute('aria-describedby', 'help');
    expect(slider).not.toHaveAttribute('aria-description');
    rerender(<ColorPicker attributes={{ saturation: { title: 'Color help' } }} />);
    expect(slider).not.toHaveAttribute('aria-description');
    rerender(<ColorPicker saturationLabel="Sättigung und Helligkeit" />);
    expect(slider).not.toHaveAttribute('aria-description');
    rerender(<ColorPicker focusable={false} />);
    expect(slider).not.toHaveAttribute('aria-description');
  });

  it('names the channels even when a parent manages keyboard focus', () => {
    const { rerender } = render(<ColorPicker format="rgba" focusable={false} />);
    for (const name of ['Saturation and brightness', 'Hue', 'Opacity']) {
      expect(screen.getByRole('slider', { name })).toHaveAttribute('tabindex', '-1');
    }

    rerender(
      <ColorPicker
        format="rgba"
        saturationLabel="Sättigung"
        hueLabel="Farbton"
        alphaLabel="Deckkraft"
      />
    );
    for (const name of ['Sättigung', 'Farbton', 'Deckkraft']) {
      expect(screen.getByRole('slider', { name })).toHaveAttribute('tabindex', '0');
    }
  });

  it.each([
    ['hex', '#0000ff'],
    ['rgb', 'rgb(0, 0, 255)'],
    ['hsl', 'hsl(240, 100%, 50%)'],
  ] as const)('reports opaque blue in %s and restores alpha in hsla', (format, expected) => {
    const props = {
      ...labels,
      name: 'shade',
      defaultValue: 'hsla(240, 100%, 50%, 0.4)',
      focusable: false,
      onChange: jest.fn(),
      onChangeEnd: jest.fn(),
    };
    const { container, rerender } = render(<ColorPicker {...props} format="hsla" />);
    const input = container.querySelector('input[name="shade"]');
    const saturation = screen.getByRole('slider', { name: 'Saturation' });
    expect(saturation).toHaveAttribute('aria-valuetext', 'rgba(0, 0, 255, 0.4)');

    rerender(<ColorPicker {...props} format={format} />);
    expect(input).toHaveValue(expected);
    expect(props.onChange).toHaveBeenNthCalledWith(1, expected);
    expect(screen.queryByRole('slider', { name: 'Opacity' })).not.toBeInTheDocument();
    expect(saturation).toHaveAttribute('tabindex', '-1');
    expect(saturation).toHaveAttribute('aria-valuenow', '100');
    expect(saturation).toHaveAttribute('aria-valuetext', 'rgba(0, 0, 255, 1)');

    rerender(<ColorPicker {...props} format="hsla" />);
    expect(input).toHaveValue(props.defaultValue);
    expect(props.onChange).toHaveBeenNthCalledWith(2, props.defaultValue);
    expect(props.onChange).toHaveBeenCalledTimes(2);
    expect(props.onChangeEnd).not.toHaveBeenCalled();
    expect(saturation).toHaveAttribute('aria-valuetext', 'rgba(0, 0, 255, 0.4)');
    expect(screen.getByRole('slider', { name: 'Opacity' })).toHaveAttribute(
      'aria-valuetext',
      '40%'
    );
  });

  it('preserves a translucent default until a keyboard edit produces an opaque value', async () => {
    const onChangeEnd = jest.fn();
    render(
      <ColorPicker {...labels} defaultValue="rgba(0, 0, 255, 0.4)" onChangeEnd={onChangeEnd} />
    );
    const saturation = screen.getByRole('slider', { name: 'Saturation' });
    expect(saturation).toHaveAttribute('aria-valuetext', 'rgba(0, 0, 255, 0.4)');

    saturation.focus();
    await userEvent.keyboard('{ArrowDown}');
    expect(saturation).toHaveFocus();
    expect(saturation).toHaveAttribute('aria-valuetext', 'rgba(0, 0, 242, 1)');
    expect(onChangeEnd).toHaveBeenCalledTimes(1);
    expect(onChangeEnd).toHaveBeenCalledWith('#0000f2');
  });

  it('exposes saturation with black across the full slider range', () => {
    render(<ColorPicker defaultValue="#000000" saturationLabel="Saturation" />);
    const slider = screen.getByRole('slider', { name: 'Saturation' });

    const expectBlack = (saturation: number) => {
      expect(slider).toHaveAttribute('aria-valuenow', String(saturation));
      expect(slider).toHaveAttribute('aria-valuetext', `S: ${saturation}%, rgba(0, 0, 0, 1)`);
    };

    expectBlack(0);
    fireEvent.keyDown(slider, { key: 'ArrowRight' });
    expectBlack(5);
    fireEvent.keyDown(slider, { key: 'End' });
    expectBlack(100);
    fireEvent.keyDown(slider, { key: 'ArrowRight' });
    expectBlack(100);
    fireEvent.keyDown(slider, { key: 'Home' });
    expectBlack(0);
    fireEvent.keyDown(slider, { key: 'ArrowLeft' });
    expectBlack(0);
  });

  it('preserves alpha and returns to color-only feedback above zero brightness', () => {
    render(
      <ColorPicker format="rgba" defaultValue="rgba(0, 0, 0, 0.5)" saturationLabel="Sättigung" />
    );
    const slider = screen.getByRole('slider', { name: 'Sättigung' });

    fireEvent.keyDown(slider, { key: 'End' });
    expect(slider).toHaveAttribute('aria-valuetext', 'S: 100%, rgba(0, 0, 0, 0.5)');
    fireEvent.keyDown(slider, { key: 'ArrowUp' });
    expect(slider).toHaveAttribute('aria-valuetext', 'rgba(13, 0, 0, 0.5)');
    fireEvent.keyDown(slider, { key: 'ArrowDown' });
    expect(slider).toHaveAttribute('aria-valuetext', 'S: 100%, rgba(0, 0, 0, 0.5)');
  });
});
