import { fireEvent, render } from '@testing-library/react';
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
