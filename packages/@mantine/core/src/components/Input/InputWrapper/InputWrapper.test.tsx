import { inputWrapperQueries, render, tests } from '@mantine-tests/core';
import { Input } from '../Input';
import { InputWrapper, InputWrapperProps, InputWrapperStylesNames } from './InputWrapper';

const defaultProps: InputWrapperProps = {
  id: 'test-id',
  children: 'test',
  label: 'test-label',
  error: 'test-error',
  description: 'test-description',
  required: true,
};

const successProps: InputWrapperProps = {
  id: 'test-id',
  children: 'test',
  label: 'test-label',
  success: 'test-success',
  description: 'test-description',
  required: true,
};

describe('@mantine/core/InputWrapper', () => {
  tests.itSupportsSystemProps<InputWrapperProps, InputWrapperStylesNames>({
    component: InputWrapper,
    props: defaultProps,
    varsResolver: true,
    children: true,
    id: false,
    displayName: '@mantine/core/InputWrapper',
    stylesApiSelectors: ['root', 'description', 'error', 'label', 'required'],
  });

  tests.itSupportsInputWrapperProps({
    component: InputWrapper,
    props: { ...defaultProps, children: <Input /> },
  });

  it('does not render error if error prop is boolean', () => {
    const { container } = render(<InputWrapper {...defaultProps} error />);
    expect(inputWrapperQueries.getError(container)).toBe(null);
  });

  it('keeps error element mounted when keepErrorMounted is set', () => {
    const { container, rerender } = render(
      <InputWrapper {...defaultProps} error={null} keepErrorMounted>
        <Input />
      </InputWrapper>
    );

    const error = inputWrapperQueries.getError(container);
    expect(error).toBeInTheDocument();
    expect(error).toBeEmptyDOMElement();
    expect(container.querySelector('input')).toHaveAttribute(
      'aria-describedby',
      'test-id-error test-id-description'
    );

    rerender(
      <InputWrapper {...defaultProps} error="updated error" keepErrorMounted>
        <Input />
      </InputWrapper>
    );
    expect(inputWrapperQueries.getError(container)).toBe(error);
    expect(error).toHaveTextContent('updated error');

    rerender(
      <InputWrapper {...defaultProps} error={null} keepErrorMounted>
        <Input />
      </InputWrapper>
    );
    expect(inputWrapperQueries.getError(container)).toBe(error);
    expect(error).toBeEmptyDOMElement();
  });

  it('does not render an empty error element by default', () => {
    const { container } = render(<InputWrapper {...defaultProps} error={null} />);
    expect(inputWrapperQueries.getError(container)).toBe(null);
  });

  it('renders success while keeping an empty error element mounted', () => {
    const { container } = render(<InputWrapper {...successProps} keepErrorMounted />);

    expect(inputWrapperQueries.getError(container)).toBeEmptyDOMElement();
    expect(inputWrapperQueries.getSuccess(container)).toHaveTextContent('test-success');
  });

  it('keeps input offsets when keepErrorMounted is set', () => {
    const { container } = render(
      <InputWrapper
        {...defaultProps}
        error={null}
        keepErrorMounted
        inputWrapperOrder={['label', 'input', 'error']}
      >
        <Input />
      </InputWrapper>
    );

    expect(container.querySelector('.mantine-Input-wrapper')).toHaveStyle({
      '--input-margin-bottom': 'calc(var(--mantine-spacing-xs) / 2)',
    });
  });

  it('generates correct ids for description and error', () => {
    const { container } = render(<InputWrapper {...defaultProps} id="test45" />);
    expect(inputWrapperQueries.getDescription(container)).toHaveAttribute(
      'id',
      'test45-description'
    );
    expect(inputWrapperQueries.getError(container)).toHaveAttribute('id', 'test45-error');
  });

  it('sets data-variant attribute based on variant prop', () => {
    const { container } = render(<InputWrapper {...defaultProps} variant="filled" />);
    expect(container.querySelector('.mantine-InputWrapper-root')).toHaveAttribute(
      'data-variant',
      'filled'
    );

    expect(inputWrapperQueries.getDescription(container)).toHaveAttribute('data-variant', 'filled');
    expect(inputWrapperQueries.getError(container)).toHaveAttribute('data-variant', 'filled');
    expect(inputWrapperQueries.getLabel(container)).toHaveAttribute('data-variant', 'filled');
  });

  it('changes label root element with labelElement prop', () => {
    const { container } = render(<InputWrapper {...defaultProps} labelElement="div" />);
    expect(inputWrapperQueries.getLabel(container).tagName).toBe('DIV');
  });

  it('supports changing root element of label, description, error and success with component prop', () => {
    const { container } = render(
      <InputWrapper
        {...defaultProps}
        labelProps={{ component: 'span' }}
        descriptionProps={{ component: 'div' }}
        errorProps={{ component: 'div' }}
      />
    );

    expect(inputWrapperQueries.getLabel(container).tagName).toBe('SPAN');
    expect(inputWrapperQueries.getLabel(container)).not.toHaveAttribute('for');
    expect(inputWrapperQueries.getDescription(container).tagName).toBe('DIV');
    expect(inputWrapperQueries.getError(container).tagName).toBe('DIV');

    const { container: successContainer } = render(
      <InputWrapper {...successProps} successProps={{ component: 'div' }} />
    );

    expect(inputWrapperQueries.getSuccess(successContainer).tagName).toBe('DIV');
  });

  it('renders success message when success prop is set', () => {
    const { container } = render(<InputWrapper {...successProps} />);
    expect(inputWrapperQueries.getSuccess(container).textContent).toBe('test-success');
  });

  it('does not render success if success prop is boolean', () => {
    const { container } = render(<InputWrapper {...successProps} success />);
    expect(inputWrapperQueries.getSuccess(container)).toBe(null);
  });

  it('does not render success when error is also set', () => {
    const { container } = render(
      <InputWrapper {...successProps} error="test-error" success="test-success" />
    );
    expect(inputWrapperQueries.getError(container).textContent).toBe('test-error');
    expect(inputWrapperQueries.getSuccess(container)).toBe(null);
  });

  it('sets data-success attribute when success prop is set', () => {
    const { container } = render(<InputWrapper {...successProps} />);
    expect(container.querySelector('.mantine-InputWrapper-root')).toHaveAttribute('data-success');
  });

  it('does not set data-success when error is also set', () => {
    const { container } = render(
      <InputWrapper {...successProps} error="test-error" success="test-success" />
    );
    expect(container.querySelector('.mantine-InputWrapper-root')).not.toHaveAttribute(
      'data-success'
    );
    expect(container.querySelector('.mantine-InputWrapper-root')).toHaveAttribute('data-error');
  });

  it('does not reference the success id in aria-describedby when the "error" slot is omitted from inputWrapperOrder', () => {
    const { container } = render(
      <InputWrapper {...successProps} inputWrapperOrder={['label', 'description', 'input']}>
        <Input />
      </InputWrapper>
    );

    expect(inputWrapperQueries.getSuccess(container)).toBe(null);
    const input = container.querySelector('input')!;
    expect(input.getAttribute('aria-describedby') || '').not.toContain('test-id-success');
  });

  it('does not reference the error id in aria-describedby when the "error" slot is omitted from inputWrapperOrder', () => {
    const { container } = render(
      <InputWrapper {...defaultProps} inputWrapperOrder={['label', 'description', 'input']}>
        <Input />
      </InputWrapper>
    );

    expect(inputWrapperQueries.getError(container)).toBe(null);
    const input = container.querySelector('input')!;
    expect(input.getAttribute('aria-describedby') || '').not.toContain('test-id-error');
  });

  it('does not reference the description id in aria-describedby when the "description" slot is omitted from inputWrapperOrder', () => {
    const { container } = render(
      <InputWrapper {...defaultProps} inputWrapperOrder={['label', 'input', 'error']}>
        <Input />
      </InputWrapper>
    );

    expect(inputWrapperQueries.getDescription(container)).toBe(null);
    const input = container.querySelector('input')!;
    expect(input.getAttribute('aria-describedby') || '').not.toContain('test-id-description');
  });

  it('references rendered element ids in aria-describedby with the default order', () => {
    const { container } = render(
      <InputWrapper {...successProps}>
        <Input />
      </InputWrapper>
    );

    const input = container.querySelector('input')!;
    const describedBy = input.getAttribute('aria-describedby') || '';
    expect(describedBy).toContain('test-id-success');
    expect(describedBy).toContain('test-id-description');
  });
});
