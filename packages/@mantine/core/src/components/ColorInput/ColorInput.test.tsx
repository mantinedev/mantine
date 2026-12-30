import { fireEvent, render } from '@testing-library/react';
import {
  inputDefaultProps,
  inputStylesApiSelectors,
  render as renderWithProvider,
  screen,
  tests,
  userEvent,
} from '@mantine-tests/core';
import { DEFAULT_THEME, MantineProvider } from '../../core';
import { __InputStylesNames } from '../Input';
import { ColorInput, ColorInputProps } from './ColorInput';

const defaultProps: ColorInputProps = {
  ...inputDefaultProps,
};

describe('@mantine/core/ColorInput', () => {
  tests.axe([
    <ColorInput aria-label="test-label" key="1" />,
    <ColorInput label="test-label" key="2" />,
    <ColorInput label="test-label" error key="3" />,
    <ColorInput label="test-label" error="test-error" id="test" key="4" />,
    <ColorInput label="test-label" description="test-description" key="5" />,
  ]);

  tests.itSupportsSystemProps<ColorInputProps, __InputStylesNames>({
    component: ColorInput,
    props: defaultProps,
    varsResolver: true,
    displayName: '@mantine/core/ColorInput',
    stylesApiSelectors: [...inputStylesApiSelectors],
  });

  tests.itSupportsInputProps<ColorInputProps>({
    component: ColorInput,
    props: defaultProps,
    selector: 'input',
  });

  tests.itSupportsSharedInputDefaults<ColorInputProps>({
    component: ColorInput,
    props: defaultProps,
    componentName: 'ColorInput',
  });

  it('restores the last valid value on blur when text is appended to an hsl color', () => {
    const { container } = render(
      <MantineProvider>
        <ColorInput defaultValue="hsl(210, 50%, 40%)" format="hsl" />
      </MantineProvider>
    );

    const input = container.querySelector('input')!;
    fireEvent.change(input, { target: { value: 'hsl(210, 50%, 40%)abc' } });
    fireEvent.blur(input);

    expect(input).toHaveValue('hsl(210, 50%, 40%)');
  });

  it('passes fullWidth prop to ColorPicker', () => {
    const { container } = render(
      <MantineProvider>
        <ColorInput popoverProps={{ opened: true, withinPortal: false }} fullWidth />
      </MantineProvider>
    );
    expect(
      container.querySelector('.mantine-ColorInput-dropdown [data-full-width]')
    ).toBeInTheDocument();
  });

  it('does not pass radius prop to ColorPicker', () => {
    const { container } = render(
      <MantineProvider>
        <ColorInput popoverProps={{ opened: true, withinPortal: false }} radius="xl" />
      </MantineProvider>
    );
    const picker = container.querySelector(
      '.mantine-ColorInput-dropdown .mantine-ColorInput-wrapper'
    ) as HTMLElement;
    expect(picker.style.getPropertyValue('--cp-radius')).toBe('var(--mantine-radius-default)');
  });

  it('opens dropdown on focus and closes it on blur', () => {
    const { container } = renderWithProvider(
      <ColorInput
        label="Color"
        popoverProps={{ withinPortal: false, transitionProps: { duration: 0 } }}
      />
    );
    const getDropdown = () => container.querySelector('.mantine-ColorInput-dropdown');
    expect(getDropdown()).not.toBeInTheDocument();

    fireEvent.focus(screen.getByLabelText('Color'));
    expect(getDropdown()).toBeInTheDocument();

    fireEvent.blur(screen.getByLabelText('Color'));
    expect(getDropdown()).not.toBeInTheDocument();
  });

  it('reopens on mouse press after Escape without moving the caret', async () => {
    const user = userEvent.setup();
    renderWithProvider(<ColorInput label="Color" defaultValue="#ff0000" />);
    const input = screen.getByLabelText<HTMLInputElement>('Color');
    await user.tab();
    await user.keyboard('{Escape}');
    expect(input).toHaveFocus();
    expect(screen.queryByRole('slider', { name: 'Hue' })).not.toBeInTheDocument();
    await user.pointer({ target: input, offset: 3, keys: '[MouseLeft>]' });
    expect(screen.getByRole('slider', { name: 'Hue' })).toBeVisible();
    await user.pointer('[/MouseLeft]');
    expect(input.selectionStart).toBe(3);
  });

  it('reverts invalid input to the last valid value on blur when fixOnBlur is set', async () => {
    renderWithProvider(<ColorInput label="Color" defaultValue="#ff0000" />);
    const input = screen.getByLabelText('Color');

    await userEvent.type(input, 'zz');
    expect(input).toHaveValue('#ff0000zz');

    fireEvent.blur(input);
    expect(input).toHaveValue('#ff0000');
  });

  it('marks a rejected hex edit until correction or blur without changing the commit', async () => {
    const onChange = jest.fn();
    const onChangeEnd = jest.fn();
    renderWithProvider(
      <ColorInput
        label="Color"
        onChange={onChange}
        onChangeEnd={onChangeEnd}
        withEyeDropper={false}
      />
    );
    const input = screen.getByLabelText('Color');
    await userEvent.tab();
    await userEvent.keyboard('#f0');
    expect(input).not.toHaveAttribute('aria-invalid');
    await userEvent.keyboard('0z{Escape}');
    expect(input).toHaveFocus();
    expect(input).toHaveValue('#f00z');
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(input).not.toHaveAttribute('data-error');
    expect(onChange).toHaveBeenLastCalledWith('#f00z');
    expect(onChangeEnd).toHaveBeenCalledTimes(1);
    await userEvent.keyboard('{Backspace}');
    expect(input).not.toHaveAttribute('aria-invalid');
    await userEvent.keyboard('z');
    expect(input).toHaveAttribute('aria-invalid', 'true');
    await userEvent.tab();
    expect(input).toHaveValue('#f00');
    expect(input).not.toHaveAttribute('aria-invalid');
    expect(onChange).toHaveBeenLastCalledWith('#f00');
    expect(onChangeEnd).toHaveBeenCalledTimes(2);
  });

  it('does not infer invalidity from initial, composing or non-hex values', () => {
    renderWithProvider(<ColorInput label="Color" defaultValue="#f00z" />);
    const input = screen.getByLabelText('Color');
    expect(input).not.toHaveAttribute('aria-invalid');
    fireEvent.input(input, { target: { value: '#f00zy' }, isComposing: true });
    expect(input).not.toHaveAttribute('aria-invalid');
    fireEvent.change(input, { target: { value: 'rgb(12,' } });
    expect(input).not.toHaveAttribute('aria-invalid');
    fireEvent.change(input, { target: { value: '#12q' } });
    expect(input).toHaveAttribute('aria-invalid', 'true');
    fireEvent.change(input, { target: { value: '#12' } });
    expect(input).not.toHaveAttribute('aria-invalid');
  });

  it('reports hex edits beyond eight digits but allows shorter prefixes', () => {
    renderWithProvider(<ColorInput label="Color" />);
    const input = screen.getByLabelText('Color');
    for (const value of ['#', '#12345', '#1234567', '#12345678']) {
      fireEvent.change(input, { target: { value } });
      expect(input).not.toHaveAttribute('aria-invalid');
    }
    fireEvent.change(input, { target: { value: '#123456789' } });
    expect(input).toHaveAttribute('aria-invalid', 'true');
    fireEvent.change(input, { target: { value: '#12345678' } });
    expect(input).not.toHaveAttribute('aria-invalid');
  });

  it('reports committed composition text without waiting for another input event', () => {
    const onCompositionEnd = jest.fn();
    const onChange = jest.fn();
    const onChangeEnd = jest.fn();
    renderWithProvider(
      <ColorInput
        label="Color"
        onCompositionEnd={onCompositionEnd}
        onChange={onChange}
        onChangeEnd={onChangeEnd}
      />
    );
    const input = screen.getByLabelText('Color');
    fireEvent.compositionStart(input);
    fireEvent.input(input, { target: { value: '#f00ｚ' }, isComposing: true });
    expect(input).not.toHaveAttribute('aria-invalid');
    fireEvent.compositionEnd(input, { data: 'ｚ' });
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(onCompositionEnd).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChangeEnd).not.toHaveBeenCalled();
  });

  it('drops the previous rejection when validation changes hands', () => {
    const { rerender } = renderWithProvider(<ColorInput label="Color" />);
    const input = screen.getByLabelText('Color');
    fireEvent.change(input, { target: { value: '#abcx' } });
    expect(input).toHaveAttribute('aria-invalid', 'true');
    rerender(<ColorInput label="Color" value="#fff" onChange={() => {}} />);
    expect(input).toHaveValue('#fff');
    rerender(<ColorInput label="Color" />);
    expect(input).not.toHaveAttribute('aria-invalid');
  });

  it('preserves externally owned validation when editing hex values', () => {
    const { rerender } = renderWithProvider(
      <ColorInput label="Color" attributes={{ input: { 'aria-invalid': false } }} />
    );
    const input = screen.getByLabelText('Color');
    fireEvent.change(input, { target: { value: '#f00z' } });
    expect(input).toHaveAttribute('aria-invalid', 'false');
    rerender(<ColorInput label="Color" warning="Check this color" />);
    fireEvent.change(input, { target: { value: '#f00zz' } });
    expect(input).not.toHaveAttribute('aria-invalid');
    const wrapperProps = { title: 'Shade', error: 'Use a custom color' };
    rerender(<ColorInput label="Color" wrapperProps={wrapperProps} />);
    fireEvent.change(input, { target: { value: '#f00x' } });
    expect(input).not.toHaveAttribute('aria-invalid');
    rerender(<ColorInput label="Color" value="#f00" onChange={() => {}} />);
    fireEvent.change(input, { target: { value: '#f00z' } });
    rerender(<ColorInput label="Color" value="#f00z" onChange={() => {}} />);
    expect(input).not.toHaveAttribute('aria-invalid');
  });

  it('keeps invalid input on blur when fixOnBlur is false', async () => {
    renderWithProvider(<ColorInput label="Color" defaultValue="#ff0000" fixOnBlur={false} />);
    const input = screen.getByLabelText('Color');

    await userEvent.type(input, 'zz');
    expect(input).not.toHaveAttribute('aria-invalid');
    fireEvent.blur(input);
    expect(input).toHaveValue('#ff0000zz');
  });

  it('makes input read-only when disallowInput is set', () => {
    renderWithProvider(<ColorInput label="Color" disallowInput />);
    expect(screen.getByLabelText('Color')).toHaveAttribute('readonly');
  });

  it('calls onChangeEnd with value converted to format when a valid color is entered', async () => {
    const spy = jest.fn();
    renderWithProvider(<ColorInput label="Color" format="rgb" onChangeEnd={spy} />);
    await userEvent.type(screen.getByLabelText('Color'), '#ff0000');
    expect(spy).toHaveBeenLastCalledWith('rgb(255, 0, 0)');
  });

  it('converts a theme swatch on selection and keeps it as the last valid input', async () => {
    const blue = DEFAULT_THEME.colors.blue[6];
    const onChangeEnd = jest.fn();
    renderWithProvider(
      <ColorInput label="Color" swatches={[blue]} format="rgb" onChangeEnd={onChangeEnd} />
    );

    const input = screen.getByLabelText('Color');
    await userEvent.click(input);
    await userEvent.click(screen.getByRole('button', { name: blue }));
    expect(onChangeEnd).toHaveBeenLastCalledWith('rgb(0, 116, 224)');
    fireEvent.change(input, { target: { value: 'oklch(50x 0.2 20)' } });
    fireEvent.blur(input);
    expect(input).toHaveValue(blue);
  });
});
