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

  it('links the active warning and description to the input', () => {
    const { container, rerender } = render(
      <InputWrapper {...successProps} warning="Check spelling" warningProps={{ id: 'spelling' }}>
        <Input />
      </InputWrapper>
    );
    const input = container.querySelector('input');
    expect(inputWrapperQueries.getWarning(container)).toHaveAttribute('id', 'spelling');
    expect(inputWrapperQueries.getSuccess(container)).toBeNull();
    expect(input).toHaveAttribute('aria-describedby', 'spelling test-id-description');
    expect(container.querySelector('.mantine-InputWrapper-root')).toHaveAttribute('data-warning');

    rerender(
      <InputWrapper {...successProps} warning>
        <Input />
      </InputWrapper>
    );
    expect(inputWrapperQueries.getWarning(container)).toBeNull();
    expect(inputWrapperQueries.getSuccess(container)).toBeNull();
    expect(input).toHaveAttribute('aria-describedby', 'test-id-description');

    rerender(
      <InputWrapper {...defaultProps} warning="Check spelling">
        <Input />
      </InputWrapper>
    );
    expect(inputWrapperQueries.getWarning(container)).toBeNull();
    expect(input).toHaveAttribute('aria-describedby', 'test-id-error test-id-description');
  });

  it('does not render success if success prop is boolean', () => {
    const { container } = render(<InputWrapper {...successProps} success />);
    expect(inputWrapperQueries.getSuccess(container)).toBe(null);
  });

  it('uses the warning size override instead of the input size', () => {
    const { container } = render(
      <InputWrapper size="sm" warning="Check spelling" warningProps={{ size: 'xl' }}>
        <Input />
      </InputWrapper>
    );
    const warning = inputWrapperQueries.getWarning(container);
    expect(warning.style.getPropertyValue('--input-warning-size')).toContain(
      '--mantine-font-size-xl'
    );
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

  it('renders children inside a block container with withBlockChildren prop', () => {
    const { container } = render(
      <InputWrapper {...defaultProps} withBlockChildren>
        <button type="button">child</button>
      </InputWrapper>
    );
    const wrapper = container.querySelector('.mantine-InputWrapper-childrenWrapper')!;
    expect(wrapper.tagName).toBe('DIV');
    expect(wrapper.querySelector('button')).toBeInTheDocument();
    expect(wrapper).toHaveAttribute('data-offset-top');
    expect(wrapper).toHaveAttribute('data-offset-bottom');
    expect(wrapper.previousElementSibling).toHaveClass('mantine-InputWrapper-description');
    expect(wrapper.nextElementSibling).toHaveClass('mantine-InputWrapper-error');
  });

  it('does not set offset attributes on the children container without description and error', () => {
    const { container } = render(
      <InputWrapper label="test-label" withBlockChildren>
        <button type="button">child</button>
      </InputWrapper>
    );
    const wrapper = container.querySelector('.mantine-InputWrapper-childrenWrapper')!;
    expect(wrapper).not.toHaveAttribute('data-offset-top');
    expect(wrapper).not.toHaveAttribute('data-offset-bottom');
  });

  it('does not render the children container without withBlockChildren prop', () => {
    const { container } = render(<InputWrapper {...defaultProps} />);
    expect(
      container.querySelector('.mantine-InputWrapper-childrenWrapper')
    ).not.toBeInTheDocument();
  });
});
