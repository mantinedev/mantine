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

  it('does not normalize a form value restored before the input loses focus', () => {
    function Demo() {
      const form = useForm({ initialValues: { color: 'ff0000' } });
      return (
        <form data-dirty={form.isDirty()}>
          <ColorInput
            name="color"
            {...form.getInputProps('color')}
            swatches={['#0000ff']}
            withPicker={false}
            onKeyDown={(event) => {
              if (event.key === 'Escape') {
                form.reset();
              }
            }}
          />
        </form>
      );
    }

    const { container } = render(
      <MantineProvider>
        <Demo />
      </MantineProvider>
    );
    const input = container.querySelector('input')!;
    fireEvent.focus(input);
    fireEvent.change(input, { target: { value: 'ff000' } });
    fireEvent.change(input, { target: { value: 'ff0000' } });
    fireEvent.click(screen.getByLabelText('#0000ff'));
    expect(input).toHaveValue('#0000ff');
    fireEvent.keyDown(input, { key: 'Escape' });
    fireEvent.blur(input);

    expect(new FormData(input.form!).get('color')).toBe('ff0000');
    expect(input.form).toHaveAttribute('data-dirty', 'false');
  });

  it.each([true, false])(
    'does not retry a rejected or skipped normalization on a later blur (fixOnBlur=%s)',
    (fixOnBlur) => {
      const onChange = jest.fn();
      function Controlled({ fix }: { fix: boolean }) {
        const [value, setValue] = useState('#00ff00');
        return (
          <ColorInput
            value={value}
            fixOnBlur={fix}
            onChange={(color) => {
              onChange(color);
              if (!color.startsWith('#')) {
                setValue(color);
              }
            }}
          />
        );
      }

      const field = (fix: boolean) => (
        <MantineProvider>
          <Controlled fix={fix} />
        </MantineProvider>
      );
      const { container, rerender } = render(field(fixOnBlur));
      const input = container.querySelector('input')!;
      fireEvent.change(input, { target: { value: 'ff0000' } });
      fireEvent.blur(input);
      expect(onChange.mock.calls).toEqual(fixOnBlur ? [['ff0000'], ['#ff0000']] : [['ff0000']]);

      rerender(field(true));
      fireEvent.focus(input);
      fireEvent.blur(input);
      expect(onChange).toHaveBeenLastCalledWith('ff0000');
    }
  );

  it('does not treat a restored value as an edit rejected earlier in the same focus', () => {
    const onChange = jest.fn();
    const field = (value: string) => (
      <MantineProvider>
        <ColorInput value={value} onChange={onChange} />
      </MantineProvider>
    );
    const { container, rerender } = render(field('#00ff00'));
    const input = container.querySelector('input')!;
    fireEvent.focus(input);
    fireEvent.change(input, { target: { value: 'ff0000' } });
    expect(input).toHaveValue('#00ff00');
    rerender(field('ff0000'));
    fireEvent.blur(input);
    expect(onChange).toHaveBeenLastCalledWith('ff0000');
  });

  it.each(['#ff0000', 'ff0000'])('marks %s as selected for a bare hex value', (color) => {
    const { container } = render(
      <MantineProvider>
        <ColorInput defaultValue="ff0000" swatches={[color]} />
      </MantineProvider>
    );
    fireEvent.focus(container.querySelector('input')!);
    const swatch = screen.getByLabelText(color);
    expect(swatch.querySelector('svg')).toBeInTheDocument();
    expect(swatch.querySelector('.mantine-ColorSwatch-colorOverlay')).toHaveStyle({
      backgroundColor: '#ff0000',
    });
  });

  it('keeps the selected swatch value when it matches the typed color ignoring case', () => {
    function Controlled() {
      const [value, setValue] = useState('#00ff00');
      return (
        <ColorInput
          value={value}
          onChange={(color) => setValue(color.toUpperCase())}
          swatches={['#ff0000', 'ff0000']}
        />
      );
    }

    const { container } = render(
      <MantineProvider>
        <Controlled />
      </MantineProvider>
    );
    const input = container.querySelector('input')!;
    fireEvent.focus(input);
    fireEvent.change(input, { target: { value: 'ff0000' } });
    fireEvent.click(screen.getByLabelText('ff0000'));
    fireEvent.blur(input);
    expect(input).toHaveValue('FF0000');
    fireEvent.focus(input);
    expect(screen.getByLabelText('ff0000').querySelector('svg')).toBeInTheDocument();
    expect(screen.getByLabelText('#ff0000').querySelector('svg')).not.toBeInTheDocument();
  });

  it('normalizes a bare hex edit when the parent changes its case', () => {
    function Controlled() {
      const [value, setValue] = useState('#00ff00');
      return <ColorInput value={value} onChange={(color) => setValue(color.toUpperCase())} />;
    }

    const { container } = render(
      <MantineProvider>
        <Controlled />
      </MantineProvider>
    );
    const input = container.querySelector('input')!;
    fireEvent.change(input, { target: { value: 'ff0000' } });
    fireEvent.blur(input);
    expect(input).toHaveValue('#FF0000');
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
