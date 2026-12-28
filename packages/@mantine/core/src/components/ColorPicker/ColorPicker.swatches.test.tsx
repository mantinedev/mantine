import { render, screen, userEvent } from '@mantine-tests/core';
import { ColorPicker } from './ColorPicker';

describe('@mantine/core/ColorPicker swatches', () => {
  const getCurrent = () => screen.getByRole('button', { current: true });

  it('distinguishes the current swatch from keyboard focus', async () => {
    const swatches = ['#ff0000', '#00ff00', '#0000ff'];
    render(<ColorPicker withPicker={false} defaultValue="#ff0000" swatches={swatches} />);

    await userEvent.tab();
    expect(getCurrent()).toHaveFocus();
    await userEvent.tab();
    const green = screen.getByRole('button', { name: '#00ff00' });
    expect(green).toHaveFocus();
    expect(getCurrent()).toHaveAccessibleName('#ff0000');

    await userEvent.keyboard('[Space]');
    expect(getCurrent()).toBe(green);
    await userEvent.tab();
    await userEvent.keyboard('{Enter}');
    await userEvent.tab({ shift: true });
    expect(green).toHaveFocus();
    expect(green).not.toHaveAttribute('aria-current');
    expect(getCurrent()).toHaveAccessibleName('#0000ff');
  });

  it('follows the controlled value even when the parent rejects a choice', async () => {
    const swatches = ['#f00', '#ff0000'];
    const onChange = jest.fn();
    const { rerender } = render(
      <ColorPicker value="#f00" swatches={swatches} onChange={onChange} />
    );

    await userEvent.click(screen.getByRole('button', { name: '#ff0000' }));
    expect(onChange).toHaveBeenCalledWith('#ff0000');
    expect(getCurrent()).toHaveAccessibleName('#f00');

    rerender(<ColorPicker value="#ff0000" swatches={swatches} />);
    expect(getCurrent()).toHaveAccessibleName('#ff0000');
    rerender(<ColorPicker value="#FF0000" swatches={swatches} />);
    expect(screen.queryByRole('button', { current: true })).toBeNull();
  });

  it('keeps both checks but marks neither duplicate as current', () => {
    const swatches = ['#f00', '#0f0', '#f00'];
    const { container, rerender } = render(<ColorPicker value="#f00" swatches={swatches} />);
    expect(container.querySelector('[aria-current]')).toBeNull();
    const duplicates = screen.getAllByRole('button', { name: '#f00' });
    expect(duplicates).toHaveLength(2);
    for (const button of duplicates) {
      expect(button.querySelector('svg[aria-hidden="true"]')).toBeInTheDocument();
    }

    rerender(<ColorPicker value="#0f0" swatches={swatches} />);
    expect(getCurrent()).toHaveAccessibleName('#0f0');
  });

  it('uses the raw value when different swatches convert to the same color', async () => {
    const props = {
      swatches: ['#0000ff7f', '#0000ff80'],
      defaultValue: '#0000ff7f',
      onChange: jest.fn(),
      onColorSwatchClick: jest.fn(),
      onChangeEnd: jest.fn(),
    };
    const { rerender } = render(<ColorPicker {...props} format="rgba" />);
    expect(getCurrent()).toHaveAccessibleName('#0000ff7f');
    await userEvent.click(screen.getByRole('button', { name: '#0000ff80' }));
    expect(getCurrent()).toHaveAccessibleName('#0000ff80');
    expect(props.onChange).toHaveBeenCalledWith('#0000ff80');
    expect(props.onColorSwatchClick).toHaveBeenCalledWith('rgba(0, 0, 255, 0.5)');
    expect(props.onChangeEnd).toHaveBeenCalledWith('rgba(0, 0, 255, 0.5)');

    rerender(<ColorPicker {...props} format="hex" />);
    expect(screen.queryByRole('button', { current: true })).toBeNull();
  });

  it('respects an explicit aria-current override on swatch buttons', () => {
    render(
      <ColorPicker
        swatches={['#FFFFFF']}
        focusable={false}
        attributes={{ swatch: { 'aria-current': false } }}
      />
    );
    const button = screen.getByRole('button', { name: '#FFFFFF' });
    expect(button).toHaveAttribute('aria-current', 'false');
    expect(button).toHaveAttribute('tabindex', '-1');
  });
});
