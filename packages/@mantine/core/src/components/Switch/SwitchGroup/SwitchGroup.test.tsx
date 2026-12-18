import { use } from 'react';
import { render, screen, tests, userEvent } from '@mantine-tests/core';
import { Switch } from '../Switch';
import {
  SwitchGroup,
  SwitchGroupContext,
  SwitchGroupProps,
  SwitchGroupStylesNames,
} from './SwitchGroup';

const defaultProps: SwitchGroupProps = {
  label: 'test-label',
  description: 'test-description',
  error: 'test-error',
  withAsterisk: true,
  children: [
    <Switch value="test-value-1" label="test-label-1" key={1} />,
    <Switch value="test-value-2" label="test-label-2" key={2} />,
    <Switch value="test-value-3" label="test-label-3" key={3} />,
  ],
};

describe('@mantine/core/SwitchGroup', () => {
  tests.axe([
    <SwitchGroup>
      <Switch value="test-1" label="test-1" />
      <Switch value="test-2" label="test-2" />
      <Switch value="test-3" label="test-3" />
    </SwitchGroup>,
  ]);

  tests.itSupportsSystemProps<SwitchGroupProps, SwitchGroupStylesNames>({
    component: SwitchGroup,
    props: defaultProps,
    children: true,
    displayName: '@mantine/core/SwitchGroup',
    stylesApiSelectors: ['root', 'description', 'error', 'label', 'required'],
  });

  it('supports uncontrolled state', async () => {
    render(<SwitchGroup {...defaultProps} defaultValue={['test-value-1']} />);
    expect(screen.getAllByRole('switch')[0]).toBeChecked();
    await userEvent.click(screen.getAllByRole('switch')[1]);
    expect(screen.getAllByRole('switch')[1]).toBeChecked();
  });

  it('supports controlled state', async () => {
    const spy = jest.fn();
    render(<SwitchGroup {...defaultProps} value={['test-value-2']} onChange={spy} />);
    expect(screen.getAllByRole('switch')[1]).toBeChecked();
    await userEvent.click(screen.getAllByRole('switch')[0]);
    expect(screen.getAllByRole('switch')[1]).toBeChecked();
    expect(screen.getAllByRole('switch')[0]).not.toBeChecked();
    expect(spy).toHaveBeenCalledWith(['test-value-2', 'test-value-1']);
  });

  it('preserves primitive values from custom controls and numeric switches', async () => {
    function CustomControl() {
      const ctx = use(SwitchGroupContext);
      return (
        <button type="button" onClick={() => ctx?.onChange(false)}>
          Toggle false
        </button>
      );
    }

    const onChange = jest.fn();
    render(
      <SwitchGroup<number | boolean> defaultValue={[1]} onChange={onChange}>
        <Switch value={2} label="Two" />
        <CustomControl />
      </SwitchGroup>
    );

    await userEvent.click(screen.getByRole('switch', { name: 'Two' }));
    expect(onChange).toHaveBeenLastCalledWith([1, 2]);
    expect(screen.getByRole('switch', { name: 'Two' })).toBeChecked();
    await userEvent.click(screen.getByRole('button', { name: 'Toggle false' }));
    expect(onChange).toHaveBeenLastCalledWith([1, 2, false]);
    await userEvent.click(screen.getByRole('button', { name: 'Toggle false' }));
    expect(onChange).toHaveBeenLastCalledWith([1, 2]);
  });

  it('supports maxSelectedValues prop', async () => {
    const spy = jest.fn();
    render(<SwitchGroup {...defaultProps} maxSelectedValues={2} onChange={spy} />);

    // Click first switch
    await userEvent.click(screen.getAllByRole('switch')[0]);
    expect(screen.getAllByRole('switch')[0]).toBeChecked();
    expect(screen.getAllByRole('switch')[2]).not.toBeDisabled();

    // Click second switch
    await userEvent.click(screen.getAllByRole('switch')[1]);
    expect(screen.getAllByRole('switch')[1]).toBeChecked();

    // Third switch should now be disabled
    expect(screen.getAllByRole('switch')[2]).toBeDisabled();

    // Clicking disabled switch should not change anything
    await userEvent.click(screen.getAllByRole('switch')[2]);
    expect(screen.getAllByRole('switch')[2]).not.toBeChecked();

    // Unchecking first switch should enable third switch
    await userEvent.click(screen.getAllByRole('switch')[0]);
    expect(screen.getAllByRole('switch')[0]).not.toBeChecked();
    expect(screen.getAllByRole('switch')[2]).not.toBeDisabled();
  });

  it('links group to the label with aria-labelledby only when label is rendered', () => {
    const { rerender } = render(
      <SwitchGroup label="Group label">
        <Switch value="a" label="A" />
      </SwitchGroup>
    );
    expect(screen.getByRole('group')).toHaveAccessibleName('Group label');

    rerender(
      <>
        <SwitchGroup>
          <Switch value="a" label="A" />
        </SwitchGroup>
      </>
    );
    expect(screen.getByRole('group')).not.toHaveAttribute('aria-labelledby');
  });
});
