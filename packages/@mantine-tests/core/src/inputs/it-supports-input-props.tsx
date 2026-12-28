import { render } from '../render';
import { itSupportsFocusEvents } from '../shared/it-supports-focus-events';
import { itSupportsInputSections } from './it-supports-input-sections';
import { itSupportsInputWrapperProps } from './it-supports-input-wrapper-props';

interface Options<Props = any> {
  component: React.ComponentType<Props>;
  props: Props;
  selector: string;
  focus?: boolean;
}

export function itSupportsInputProps<Props>(
  options: Options<Props>,
  name = 'supports input props'
) {
  describe(name, () => {
    itSupportsInputWrapperProps(options);
    itSupportsInputSections(options);
    it('forwards warning and withStateTextColor to Input', () => {
      const { container } = render(
        <options.component {...options.props} error={undefined} warning withStateTextColor />
      );
      const wrapper = container.querySelector('.mantine-Input-wrapper');
      expect(wrapper).toHaveAttribute('data-warning');
      expect(wrapper).toHaveAttribute('data-with-state-text-color');
    });

    options.focus !== false && itSupportsFocusEvents(options);
  });
}
