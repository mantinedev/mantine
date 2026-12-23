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

function MaskedInput(options: UseMaskOptions) {
  const { ref, rawValue } = useMask(options);
  return <input ref={ref} data-raw={rawValue} />;
}

describe('@mantine/hooks/use-mask', () => {
  it.each(['paste', 'input'])(
    'preserves digits when editing a dynamic mask via %s',
    async (event) => {
      const user = userEvent.setup();
      render(
        <MaskedInput
          mask="9999 9999 9999 9999"
          modify={(value) => (/^3[47]/.test(value) ? { mask: '9999 999999 99999' } : undefined)}
        />
      );
      const input = screen.getByRole<HTMLInputElement>('textbox');
      await user.type(input, '37828224631000');

      if (event === 'paste') {
        await user.paste('5');
      } else {
        fireEvent.input(input, { target: { value: '3782 822463 10005' } });
      }
      expect(input).toHaveValue('3782 822463 10005');
      expect(input).toHaveAttribute('data-raw', '378282246310005');
      expect(input.selectionStart).toBe(input.value.length);

      input.select();
      if (event === 'paste') {
        await user.paste('4111111111111111');
      } else {
        fireEvent.input(input, { target: { value: '4111111111111111' } });
      }
      expect(input).toHaveValue('4111 1111 1111 1111');
      expect(input).toHaveAttribute('data-raw', '4111111111111111');
    }
  );

  it('excludes a dynamic literal prefix from the pasted raw value', async () => {
    const user = userEvent.setup();
    render(
      <MaskedInput
        mask="999 999 9999"
        modify={(value) => (value.startsWith('7') ? { mask: '+44 9999 999999' } : undefined)}
      />
    );
    const input = screen.getByRole('textbox');
    await user.click(input);
    await user.paste('7123456789');
    expect(input).toHaveValue('+44 7123 456789');
    expect(input).toHaveAttribute('data-raw', '7123456789');
  });

  it('ignores pasted separators when choosing a mask by length', async () => {
    const user = userEvent.setup();
    render(
      <MaskedInput
        mask="****-****"
        modify={(value) => (value.length > 8 ? { mask: 'aa9999999' } : undefined)}
      />
    );
    const input = screen.getByRole('textbox');
    await user.click(input);
    await user.paste('1234-5678');
    expect(input).toHaveAttribute('data-raw', '12345678');
  });

  it('keeps autofilled digits matching the slot character', async () => {
    render(<MaskedInput mask="9999" slotChar="0" />);
    const input = screen.getByRole('textbox');
    await userEvent.click(input);
    fireEvent.input(input, { target: { value: '0123' } });
    expect(input).toHaveAttribute('data-raw', '0123');
  });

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
});
