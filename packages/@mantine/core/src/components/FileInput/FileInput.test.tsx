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
});
