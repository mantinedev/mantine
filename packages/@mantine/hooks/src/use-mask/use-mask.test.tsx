import { useMemo } from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useMask, UseMaskOptions } from './use-mask';

function InlineOptionsInput() {
  const { ref } = useMask({ mask: '99.08.2026' });
  return <input aria-label="date" ref={ref} />;
}

function MemoizedOptionsInput() {
  const options = useMemo<UseMaskOptions>(() => ({ mask: '99.08.2026' }), []);
  const { ref } = useMask(options);
  return <input aria-label="date" ref={ref} />;
}

function CardNumberInput() {
  const { ref } = useMask({
    mask: '9999 9999 9999 9999',
    modify: (value) => (/^3[47]/.test(value) ? { mask: '9999 999999 99999' } : undefined),
  });
  return <input aria-label="card" ref={ref} />;
}

describe('@mantine/hooks/use-mask', () => {
  it('does not parse slot placeholders back into the value when the ref is reattached', async () => {
    render(<InlineOptionsInput />);
    const input = screen.getByLabelText('date');

    await userEvent.click(input);
    expect(input).toHaveValue('__.08.2026');

    await userEvent.keyboard('01');
    expect(input).toHaveValue('01.08.2026');
  });

  it('does not parse slot placeholders back into the value with memoized options', async () => {
    render(<MemoizedOptionsInput />);
    const input = screen.getByLabelText('date');

    await userEvent.click(input);
    expect(input).toHaveValue('__.08.2026');

    await userEvent.keyboard('0');
    expect(input).toHaveValue('0_.08.2026');

    await userEvent.keyboard('1');
    expect(input).toHaveValue('01.08.2026');
  });

  it('keeps the value when pasting into a mask changed by modify', async () => {
    render(<CardNumberInput />);
    const input = screen.getByLabelText('card') as HTMLInputElement;

    await userEvent.click(input);
    await userEvent.keyboard('37828224631000');
    expect(input).toHaveValue('3782 822463 1000_');

    input.setSelectionRange(16, 16);
    await userEvent.paste('5');
    expect(input).toHaveValue('3782 822463 10005');
  });

  it('keeps the value when an input event changes a mask changed by modify', async () => {
    render(<CardNumberInput />);
    const input = screen.getByLabelText('card') as HTMLInputElement;

    await userEvent.click(input);
    await userEvent.keyboard('37828224631000');
    expect(input).toHaveValue('3782 822463 1000_');

    fireEvent.input(input, { target: { value: '3782 822463 10005_' } });
    expect(input).toHaveValue('3782 822463 10005');
  });
});
