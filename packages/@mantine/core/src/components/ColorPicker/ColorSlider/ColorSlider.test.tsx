import { fireEvent } from '@testing-library/react';
import { render, screen } from '@mantine-tests/core';
import { AlphaSlider } from '../AlphaSlider/AlphaSlider';
import { HueSlider } from '../HueSlider/HueSlider';

describe('@mantine/core/ColorSlider', () => {
  it.each([
    { channel: 'hue', value: 250, up: 268, down: 232 },
    { channel: 'hue', value: 0, up: 18, down: 0 },
    { channel: 'hue', value: 360, up: 360, down: 342 },
    { channel: 'alpha', value: 0.532, up: 0.58, down: 0.48 },
    { channel: 'alpha', value: 0, up: 0.05, down: 0 },
    { channel: 'alpha', value: 1, up: 1, down: 0.95 },
  ])('steps $channel from $value with vertical arrows', ({ channel, value, up, down }) => {
    const calls: [string, number][] = [];
    const props = {
      value,
      onChange: (next: number) => calls.push(['change', next]),
      onChangeEnd: (next: number) => calls.push(['end', next]),
    };
    render(channel === 'hue' ? <HueSlider {...props} /> : <AlphaSlider {...props} color="#fff" />);

    const slider = screen.getByRole('slider');
    expect(fireEvent.keyDown(slider, { key: 'ArrowUp' })).toBe(false);
    expect(fireEvent.keyDown(slider, { key: 'ArrowDown' })).toBe(false);
    expect(calls).toEqual([
      ['change', up],
      ['end', up],
      ['change', down],
      ['end', down],
    ]);
    expect(slider).toHaveAttribute('aria-valuenow', String(value));
  });

  it.each(['PageUp', 'PageDown', 'Tab'])('leaves %s unhandled', (key) => {
    const onChange = jest.fn();
    const onChangeEnd = jest.fn();
    render(<HueSlider value={90} onChange={onChange} onChangeEnd={onChangeEnd} />);

    expect(fireEvent.keyDown(screen.getByRole('slider'), { key })).toBe(true);
    expect(onChange).not.toHaveBeenCalled();
    expect(onChangeEnd).not.toHaveBeenCalled();
  });
});
