import { useState } from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { useForm } from '@mantine/form';
import { inputDefaultProps, inputStylesApiSelectors, tests } from '@mantine-tests/core';
import { MantineProvider } from '../../core';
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

  it.each([
    ['hex', 'ff0000', '#ff0000'],
    ['hex', 'F00', '#F00'],
    ['hexa', 'ff000080', '#ff000080'],
    ['hexa', 'f008', '#f008'],
  ] as const)('adds missing # to %s color %s on blur', (format, entered, expected) => {
    const onChange = jest.fn();
    const { container } = render(
      <MantineProvider>
        <ColorInput defaultValue="#00ff00" format={format} onChange={onChange} />
      </MantineProvider>
    );

    const input = container.querySelector('input')!;
    fireEvent.change(input, { target: { value: entered } });
    expect(input).toHaveValue(entered);

    fireEvent.blur(input);
    expect(input).toHaveValue(expected);
    expect(onChange.mock.calls).toStrictEqual([[entered], [expected]]);
  });

  it('does not change a hex color without # on blur when fixOnBlur is false', () => {
    const { container } = render(
      <MantineProvider>
        <ColorInput defaultValue="#00ff00" fixOnBlur={false} />
      </MantineProvider>
    );

    const input = container.querySelector('input')!;
    fireEvent.change(input, { target: { value: 'ff0000' } });
    fireEvent.blur(input);

    expect(input).toHaveValue('ff0000');
  });

  it.each([
    ['readOnly', { readOnly: true }],
    ['disallowInput', { disallowInput: true }],
    ['editable', {}],
  ])('keeps supplied uncontrolled value without # on blur (%s)', (_name, props) => {
    const { container } = render(
      <MantineProvider>
        <form>
          <ColorInput name="color" defaultValue="ff0000" {...props} />
        </form>
      </MantineProvider>
    );

    const input = container.querySelector('input')!;
    fireEvent.focus(input);
    fireEvent.blur(input);

    expect(new FormData(container.querySelector('form')!).get('color')).toBe('ff0000');
    expect(
      container.querySelector('.mantine-ColorInput-colorPreview .mantine-ColorSwatch-colorOverlay')
    ).toHaveStyle({ backgroundColor: '#ff0000' });
  });

  it.each([
    ['readOnly', { readOnly: true }],
    ['disallowInput', { disallowInput: true }],
    ['editable', {}],
  ])('keeps supplied controlled value without # on blur (%s)', (_name, props) => {
    const onChange = jest.fn();
    function Controlled() {
      const [value, setValue] = useState('ff0000');
      const handleChange = (color: string) => {
        onChange(color);
        setValue(color);
      };
      return <ColorInput value={value} onChange={handleChange} {...props} />;
    }

    const { container } = render(
      <MantineProvider>
        <Controlled />
      </MantineProvider>
    );

    const input = container.querySelector('input')!;
    fireEvent.focus(input);
    fireEvent.blur(input);

    expect(input).toHaveValue('ff0000');
    expect(onChange).not.toHaveBeenCalledWith('#ff0000');
  });

  it('keeps supplied value without # when an invalid edit is reverted on blur', () => {
    const { container } = render(
      <MantineProvider>
        <ColorInput defaultValue="ff0000" />
      </MantineProvider>
    );

    const input = container.querySelector('input')!;
    fireEvent.change(input, { target: { value: 'ff0000z' } });
    fireEvent.blur(input);

    expect(input).toHaveValue('ff0000');
  });

  it('keeps supplied value without # on blur when the parent rejects an edit', () => {
    const onChange = jest.fn();
    const { container } = render(
      <MantineProvider>
        <ColorInput value="ff0000" onChange={onChange} />
      </MantineProvider>
    );

    const input = container.querySelector('input')!;
    fireEvent.change(input, { target: { value: '00ff00' } });
    fireEvent.blur(input);

    expect(onChange.mock.calls).toStrictEqual([['00ff00'], ['ff0000']]);
  });

  it('keeps supplied value without # on blur after the form is reset', () => {
    function Demo() {
      const form = useForm({ initialValues: { color: 'ff0000' } });
      return (
        <>
          <ColorInput {...form.getInputProps('color')} />
          <button type="button" onClick={form.reset}>
            reset
          </button>
        </>
      );
    }

    const { container } = render(
      <MantineProvider>
        <Demo />
      </MantineProvider>
    );

    const input = container.querySelector('input')!;
    fireEvent.change(input, { target: { value: 'ff000' } });
    fireEvent.change(input, { target: { value: 'ff0000' } });
    fireEvent.blur(input);
    expect(input).toHaveValue('#ff0000');

    fireEvent.click(screen.getByText('reset'));
    fireEvent.focus(input);
    fireEvent.blur(input);
    expect(input).toHaveValue('ff0000');
  });

  it('previews a hex color entered without #', () => {
    const { container } = render(
      <MantineProvider>
        <ColorInput defaultValue="#00ff00" popoverProps={{ opened: true, withinPortal: false }} />
      </MantineProvider>
    );

    fireEvent.change(container.querySelector('input')!, { target: { value: 'ff0000' } });

    expect(
      container.querySelector('.mantine-ColorInput-colorPreview .mantine-ColorSwatch-colorOverlay')
    ).toHaveStyle({ backgroundColor: '#ff0000' });
    expect(container.querySelector('.mantine-ColorInput-thumb')).toHaveStyle({
      backgroundColor: '#ff0000',
    });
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
});
