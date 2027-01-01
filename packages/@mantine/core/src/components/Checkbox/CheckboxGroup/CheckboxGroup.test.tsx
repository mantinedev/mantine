import { use } from 'react';
import { render, screen, tests, userEvent } from '@mantine-tests/core';
import { Checkbox } from '../Checkbox';
import {
  CheckboxGroup,
  CheckboxGroupContext,
  CheckboxGroupProps,
  CheckboxGroupStylesNames,
} from './CheckboxGroup';

const defaultProps: CheckboxGroupProps = {
  label: 'test-label',
  description: 'test-description',
  error: 'test-error',
  withAsterisk: true,
  children: [
    <Checkbox value="test-value-1" label="test-label-1" key={1} />,
    <Checkbox value="test-value-2" label="test-label-2" key={2} />,
    <Checkbox value="test-value-3" label="test-label-3" key={3} />,
  ],
};

describe('@mantine/core/CheckboxGroup', () => {
  tests.axe([
    <CheckboxGroup>
      <Checkbox value="test-1" label="test-1" />
      <Checkbox value="test-2" label="test-2" />
      <Checkbox value="test-3" label="test-3" />
    </CheckboxGroup>,
  ]);

  tests.itSupportsSystemProps<CheckboxGroupProps, CheckboxGroupStylesNames>({
    component: CheckboxGroup,
    props: defaultProps,
    children: true,
    displayName: '@mantine/core/CheckboxGroup',
    stylesApiSelectors: ['root', 'description', 'error', 'label', 'required'],
  });

  it('supports uncontrolled state', async () => {
    render(<CheckboxGroup {...defaultProps} defaultValue={['test-value-1']} />);
    expect(screen.getAllByRole('checkbox')[0]).toBeChecked();
    await userEvent.click(screen.getAllByRole('checkbox')[1]);
    expect(screen.getAllByRole('checkbox')[1]).toBeChecked();
  });

  it('supports controlled state', async () => {
    const spy = jest.fn();
    render(<CheckboxGroup {...defaultProps} value={['test-value-2']} onChange={spy} />);
    expect(screen.getAllByRole('checkbox')[1]).toBeChecked();
    await userEvent.click(screen.getAllByRole('checkbox')[0]);
    expect(screen.getAllByRole('checkbox')[1]).toBeChecked();
    expect(screen.getAllByRole('checkbox')[0]).not.toBeChecked();
    expect(spy).toHaveBeenCalledWith(['test-value-2', 'test-value-1']);
  });

  it('preserves primitive values from custom controls and numeric checkboxes', async () => {
    function CustomControl() {
      const ctx = use(CheckboxGroupContext);
      return (
        <button type="button" onClick={() => ctx?.onChange(false)}>
          Toggle false
        </button>
      );
    }

    const onChange = jest.fn();
    render(
      <CheckboxGroup<number | boolean> defaultValue={[1]} onChange={onChange}>
        <CustomControl />
        <Checkbox value={2} label="Two" />
      </CheckboxGroup>
    );

    await userEvent.click(screen.getByRole('button', { name: 'Toggle false' }));
    expect(onChange).toHaveBeenLastCalledWith([1, false]);
    await userEvent.click(screen.getByRole('checkbox', { name: 'Two' }));
    expect(onChange).toHaveBeenLastCalledWith([1, false, 2]);
    expect(screen.getByRole('checkbox', { name: 'Two' })).toBeChecked();
    await userEvent.click(screen.getByRole('button', { name: 'Toggle false' }));
    expect(onChange).toHaveBeenLastCalledWith([1, 2]);
  });

  it('supports maxSelectedValues prop', async () => {
    const spy = jest.fn();
    render(<CheckboxGroup {...defaultProps} maxSelectedValues={2} onChange={spy} />);

    // Click first checkbox
    await userEvent.click(screen.getAllByRole('checkbox')[0]);
    expect(screen.getAllByRole('checkbox')[0]).toBeChecked();
    expect(screen.getAllByRole('checkbox')[2]).not.toBeDisabled();

    // Click second checkbox
    await userEvent.click(screen.getAllByRole('checkbox')[1]);
    expect(screen.getAllByRole('checkbox')[1]).toBeChecked();

    // Third checkbox should now be disabled
    expect(screen.getAllByRole('checkbox')[2]).toBeDisabled();

    // Clicking disabled checkbox should not change anything
    await userEvent.click(screen.getAllByRole('checkbox')[2]);
    expect(screen.getAllByRole('checkbox')[2]).not.toBeChecked();

    // Unchecking first checkbox should enable third checkbox
    await userEvent.click(screen.getAllByRole('checkbox')[0]);
    expect(screen.getAllByRole('checkbox')[0]).not.toBeChecked();
    expect(screen.getAllByRole('checkbox')[2]).not.toBeDisabled();
  });

  it('disables hidden input when the component is disabled', () => {
    const { container } = render(
      <CheckboxGroup name="group" defaultValue={['a']} disabled>
        <Checkbox value="a" label="A" />
      </CheckboxGroup>
    );
    expect(container.querySelector('input[type="hidden"]')).toBeDisabled();
  });

  it('links group to the label with aria-labelledby only when label is rendered', () => {
    const { rerender } = render(
      <CheckboxGroup label="Group label">
        <Checkbox value="a" label="A" />
      </CheckboxGroup>
    );
    expect(screen.getByRole('group')).toHaveAccessibleName('Group label');

    rerender(
      <>
        <CheckboxGroup>
          <Checkbox value="a" label="A" />
        </CheckboxGroup>
      </>
    );
    expect(screen.getByRole('group')).not.toHaveAttribute('aria-labelledby');
  });
});
