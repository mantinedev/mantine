import { inputDefaultProps, inputStylesApiSelectors, render, tests } from '@mantine-tests/core';
import { __InputStylesNames } from '../Input';
import { FileInput, FileInputProps } from './FileInput';

const defaultProps: FileInputProps = {
  ...inputDefaultProps,
  placeholder: 'test-placeholder',
};

describe('@mantine/core/FileInput', () => {
  tests.axe([<FileInput aria-label="test-label" key="1" />]);

  tests.itSupportsSystemProps<FileInputProps, __InputStylesNames | 'placeholder'>({
    component: FileInput,
    props: defaultProps,
    selector: '.mantine-FileInput-root',
    displayName: '@mantine/core/FileInput',
    stylesApiSelectors: [...inputStylesApiSelectors],
  });

  tests.itSupportsInputProps<FileInputProps>({
    component: FileInput,
    props: defaultProps,
    selector: 'button',
  });

  tests.itSupportsSharedInputDefaults<FileInputProps>({
    component: FileInput,
    props: defaultProps,
    componentName: 'FileInput',
  });

  it('disables file input when the component is disabled', () => {
    const { container } = render(<FileInput {...defaultProps} name="file" disabled />);
    expect(container.querySelector('input[type="file"]')).toBeDisabled();
  });

  it.each([true, false, undefined])(
    'preserves FileButton input defaults with disabled=%s',
    (disabled) => {
      const { container } = render(<FileInput name="upload" disabled={disabled} />, {
        components: {
          FileButton: {
            defaultProps: {
              inputProps: { required: true, accept: '.pdf', form: 'docs', disabled: !disabled },
            },
          },
        },
      });
      const input = container.querySelector('input[type="file"]');
      expect(input).toBeRequired();
      expect(input).toHaveAttribute('accept', '.pdf');
      expect(input).toHaveAttribute('form', 'docs');
      expect(input).toHaveProperty('disabled', disabled ?? true);
    }
  );
});
