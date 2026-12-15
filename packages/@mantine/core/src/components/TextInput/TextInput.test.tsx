import { Profiler } from 'react';
import {
  inputDefaultProps,
  inputStylesApiSelectors,
  render,
  screen,
  tests,
  userEvent,
} from '@mantine-tests/core';
import { __InputStylesNames } from '../Input';
import { TextInput, TextInputProps } from './TextInput';

const defaultProps: TextInputProps = {
  ...inputDefaultProps,
};

describe('@mantine/core/TextInput', () => {
  tests.axe([
    <TextInput aria-label="test-label" key="1" />,
    <TextInput label="test-label" key="2" />,
    <TextInput label="test-label" error key="3" />,
    <TextInput label="test-label" error="test-error" id="test" key="4" />,
    <TextInput label="test-label" description="test-description" key="5" />,
  ]);

  tests.itSupportsSystemProps<TextInputProps, __InputStylesNames>({
    component: TextInput,
    props: defaultProps,
    displayName: '@mantine/core/TextInput',
    stylesApiSelectors: [...inputStylesApiSelectors],
  });

  tests.itSupportsInputProps<TextInputProps>({
    component: TextInput,
    props: defaultProps,
    selector: 'input',
  });

  tests.itSupportsSharedInputDefaults<TextInputProps>({
    component: TextInput,
    props: defaultProps,
    componentName: 'TextInput',
  });

  it('commits once at mount with static id', () => {
    const phases: string[] = [];
    render(
      <Profiler id="text-input" onRender={(_id, phase) => phases.push(phase)}>
        <TextInput label="Label" id="static-id" />
      </Profiler>
    );
    expect(phases).toEqual(['mount']);
  });

  it('focuses input when label is clicked with static id', async () => {
    render(<TextInput label="Label" id="static-id" />);
    expect(screen.getByText('Label')).toHaveAttribute('for', 'static-id');
    await userEvent.click(screen.getByText('Label'));
    expect(screen.getByRole('textbox')).toHaveFocus();
  });

  it('references rendered description and error in aria-describedby with static id', () => {
    const { container } = render(
      <TextInput label="Label" description="Description" error="Error" id="static-id" />
    );
    const ids = screen
      .getByRole('textbox')
      .getAttribute('aria-describedby')!
      .split(' ')
      .filter(Boolean);
    expect(ids).toHaveLength(2);
    ids.forEach((id) => expect(container.querySelector(`#${id}`)).toBeInTheDocument());
  });

  it('updates input id and label for when id changes after mount', () => {
    const { rerender } = render(<TextInput label="Label" id="id-a" />);
    rerender(<TextInput label="Label" id="id-b" />);
    expect(screen.getByRole('textbox')).toHaveAttribute('id', 'id-b');
    expect(screen.getByText('Label')).toHaveAttribute('for', 'id-b');
  });

  it('generates unique connected ids for inputs without id', () => {
    render(
      <>
        <TextInput label="First" />
        <TextInput label="Second" />
      </>
    );
    const first = screen.getByLabelText('First');
    const second = screen.getByLabelText('Second');
    expect(first.id).toMatch(/^mantine-/);
    expect(second.id).toMatch(/^mantine-/);
    expect(first.id).not.toBe(second.id);
  });
});
