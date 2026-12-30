import {
  inputDefaultProps,
  inputStylesApiSelectors,
  render,
  screen,
  tests,
} from '@mantine-tests/core';
import { __InputStylesNames } from '../Input';
import { Textarea, TextareaProps } from './Textarea';

const defaultProps: TextareaProps = {
  ...inputDefaultProps,
};

describe('@mantine/core/Textarea', () => {
  tests.axe([
    <Textarea aria-label="test-label" key="1" />,
    <Textarea label="test-label" key="2" />,
    <Textarea label="test-label" error key="3" />,
    <Textarea label="test-label" error="test-error" id="test" key="4" />,
    <Textarea label="test-label" description="test-description" key="5" />,
  ]);

  tests.itSupportsSystemProps<TextareaProps, __InputStylesNames>({
    component: Textarea,
    props: defaultProps,
    displayName: '@mantine/core/Textarea',
    stylesApiSelectors: [...inputStylesApiSelectors],
  });

  tests.itSupportsInputProps<TextareaProps>({
    component: Textarea,
    props: defaultProps,
    selector: 'textarea',
  });

  tests.itSupportsSharedInputDefaults<TextareaProps>({
    component: Textarea,
    props: defaultProps,
    componentName: 'Textarea',
  });

  it('renders bottomSection inside the wrapper after the textarea', () => {
    const { container } = render(
      <Textarea
        aria-label="notes"
        rows={4}
        bottomSection={<span>0/1000</span>}
        bottomSectionProps={{ 'data-testid': 'bottom-section' } as any}
      />
    );

    const wrapper = container.querySelector('.mantine-Textarea-wrapper');
    const textarea = screen.getByRole('textbox');
    const bottomSection = screen.getByTestId('bottom-section');

    expect(wrapper).toHaveAttribute('data-with-bottom-section');
    expect(wrapper).toContainElement(textarea);
    expect(wrapper).toContainElement(bottomSection);
    expect(bottomSection).toHaveTextContent('0/1000');
    expect(textarea.compareDocumentPosition(bottomSection)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
  });
});
