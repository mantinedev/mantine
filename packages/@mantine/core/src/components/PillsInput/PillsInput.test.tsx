import {
  inputDefaultProps,
  inputStylesApiSelectors,
  render,
  screen,
  tests,
  userEvent,
} from '@mantine-tests/core';
import { __InputStylesNames } from '../Input';
import { PillsInput, PillsInputProps } from './PillsInput';

const defaultProps: PillsInputProps = {
  ...inputDefaultProps,
  children: <PillsInput.Field />,
};

describe('@mantine/core/PillsInput', () => {
  tests.axe([
    <PillsInput label="test-label" key="1">
      <PillsInput.Field />
    </PillsInput>,

    <PillsInput label="test-label" description="test-description" key="2">
      <PillsInput.Field />
    </PillsInput>,

    <PillsInput label="test-label" error="test-error" key="3">
      <PillsInput.Field />
    </PillsInput>,

    <PillsInput key="4">
      <PillsInput.Field aria-label="test-label" />
    </PillsInput>,
  ]);

  tests.itSupportsSystemProps<PillsInputProps, __InputStylesNames>({
    component: PillsInput,
    props: defaultProps,
    children: true,
    displayName: '@mantine/core/PillsInput',
    stylesApiSelectors: [...inputStylesApiSelectors],
  });

  tests.itSupportsInputWrapperProps<PillsInputProps>({
    component: PillsInput,
    props: defaultProps,
  });

  tests.itSupportsInputSections<PillsInputProps>({
    component: PillsInput,
    props: defaultProps,
  });

  tests.itSupportsSharedInputDefaults<PillsInputProps>({
    component: PillsInput,
    props: defaultProps,
    componentName: 'PillsInput',
  });

  it('focuses the field when the wrapper is clicked', async () => {
    const { container } = render(
      <PillsInput label="test-label">
        <PillsInput.Field />
      </PillsInput>
    );
    await userEvent.click(container.querySelector('.mantine-PillsInput-input')!);
    expect(screen.getByRole('textbox')).toHaveFocus();
  });

  it('does not focus the field when the wrapper is clicked inside disabled fieldset', async () => {
    const { container } = render(
      <fieldset disabled>
        <PillsInput label="test-label">
          <PillsInput.Field />
        </PillsInput>
      </fieldset>
    );
    await userEvent.click(container.querySelector('.mantine-PillsInput-input')!);
    expect(screen.getByRole('textbox')).not.toHaveFocus();
  });

  it('marks the field as required when required is set', () => {
    const { rerender } = render(
      <PillsInput label="test-label" required>
        <PillsInput.Field />
      </PillsInput>
    );
    expect(screen.getByRole('textbox')).toHaveAttribute('aria-required', 'true');

    rerender(
      <PillsInput label="test-label">
        <PillsInput.Field />
      </PillsInput>
    );
    expect(screen.getByRole('textbox')).not.toHaveAttribute('aria-required');
  });

  it('preserves the validation state of a standalone field', () => {
    render(<PillsInput.Field aria-label="Team tags" aria-required aria-invalid />);
    const field = screen.getByRole('textbox', { name: 'Team tags' });
    expect(field).toBeInvalid();
    expect(field).toBeRequired();
  });

  it('keeps field descriptions alongside the current wrapper messages without duplicate ids', () => {
    const { rerender } = render(
      <>
        <p id="policy">Include a department</p>
        <PillsInput
          label="Team tags"
          description="Use commas"
          descriptionProps={{ id: 'hint' }}
          error="Add a tag"
        >
          <PillsInput.Field aria-describedby="policy hint" />
        </PillsInput>
      </>
    );
    const field = screen.getByRole('textbox', { name: 'Team tags' });
    expect(field).toHaveAccessibleDescription('Add a tag Use commas Include a department');
    expect(field.getAttribute('aria-describedby')!.split(/\s+/)).toHaveLength(3);

    rerender(
      <>
        <p id="policy">Include a department</p>
        <PillsInput label="Team tags" success="Tag saved">
          <PillsInput.Field aria-describedby="policy" />
        </PillsInput>
      </>
    );
    expect(field).toHaveAccessibleDescription('Tag saved Include a department');
  });

  it('lets explicit false field states override wrapper defaults', () => {
    render(
      <PillsInput label="Team tags" error required loading>
        <PillsInput.Field aria-invalid={false} aria-required={false} aria-busy={false} />
      </PillsInput>
    );
    const field = screen.getByRole('textbox', { name: 'Team tags' });
    expect(field).toHaveAttribute('aria-invalid', 'false');
    expect(field).toHaveAttribute('aria-required', 'false');
    expect(field).toHaveAttribute('aria-busy', 'false');
  });

  it('exposes loading on the field until the update is complete', () => {
    const { rerender } = render(
      <PillsInput label="Members" loading>
        <PillsInput.Field />
      </PillsInput>
    );
    const field = screen.getByRole('textbox', { name: 'Members' });
    expect(field).toHaveAttribute('aria-busy', 'true');
    rerender(
      <PillsInput label="Members">
        <PillsInput.Field />
      </PillsInput>
    );
    expect(field).not.toHaveAttribute('aria-busy');
  });

  it('calls onMouseDown passed to the field', async () => {
    const spy = jest.fn();
    render(
      <PillsInput label="test-label">
        <PillsInput.Field onMouseDown={spy} />
      </PillsInput>
    );
    await userEvent.click(screen.getByRole('textbox'));
    expect(spy).toHaveBeenCalledTimes(1);
  });
});
