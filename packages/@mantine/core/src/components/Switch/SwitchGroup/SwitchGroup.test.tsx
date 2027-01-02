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

  it('toggles numbers and serializes the selected values for form submission', async () => {
    function Selection() {
      const group = use(SwitchGroupContext);
      return <output>{JSON.stringify(group?.value.filter((v) => !group.isDisabled?.(v)))}</output>;
    }

    const onChange = jest.fn();
    const { container } = render(
      <SwitchGroup<number>
        name="choice"
        defaultValue={[1]}
        maxSelectedValues={2}
        onChange={onChange}
      >
        <Switch value={1} />
        <Switch value={2} />
        <Switch value={3} />
        <Switch value="2" />
        <Selection />
      </SwitchGroup>
    );
    const [, second, third, stringOption] = screen.getAllByRole('switch');
    await userEvent.click(second);
    expect(onChange).toHaveBeenLastCalledWith([1, 2]);
    expect(second).toBeChecked();
    expect(third).toBeDisabled();
    expect(stringOption).toBeDisabled();
    expect(stringOption).not.toBeChecked();
    expect(container.querySelector('input[type="hidden"]')).toHaveValue('1,2');
    expect(screen.getByRole('status')).toHaveTextContent('["1","2"]');
    await userEvent.click(second);
    expect(onChange).toHaveBeenLastCalledWith([1]);
    expect(third).toBeEnabled();
  });

  it('sends the input event to a custom provider for numeric options', async () => {
    const onChange = jest.fn();
    render(
      <SwitchGroupContext
        value={{ value: [], size: undefined, onChange: (event) => onChange(event.currentTarget) }}
      >
        <Switch value={2} />
      </SwitchGroupContext>
    );
    const input = screen.getByRole('switch');
    await userEvent.click(input);
    expect(onChange).toHaveBeenCalledWith(input);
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

  it('exposes group readOnly on focusable switches and blocks Space', async () => {
    const onChange = jest.fn();
    const child = <Switch value="test-value-1" label="test-label-1" onChange={onChange} />;
    const { rerender } = render(
      <SwitchGroup defaultValue={['test-value-1']} readOnly>
        {child}
      </SwitchGroup>
    );
    const input = screen.getByRole('switch', { name: 'test-label-1' });
    expect(input).toHaveAttribute('aria-readonly', 'true');
    expect(input).toBeChecked();

    await userEvent.tab();
    expect(input).toHaveFocus();
    await userEvent.keyboard('[Space]');
    expect(input).toHaveFocus();
    expect(input).toBeChecked();

    expect(onChange).not.toHaveBeenCalled();
    rerender(<SwitchGroup defaultValue={['test-value-1']}>{child}</SwitchGroup>);
    expect(input).not.toHaveAttribute('aria-readonly');
    await userEvent.keyboard('[Space]');
    expect(input).not.toBeChecked();
    expect(onChange).toHaveBeenCalledTimes(1);
  });

  it('does not change value when readOnly is set', async () => {
    const spy = jest.fn();
    render(
      <SwitchGroup {...defaultProps} defaultValue={['test-value-1']} readOnly onChange={spy} />
    );
    const switches = screen.getAllByRole('switch');
    await userEvent.click(switches[1]);
    await userEvent.click(switches[0]);
    expect(spy).not.toHaveBeenCalled();
    expect(switches[0]).toBeChecked();
    expect(switches[1]).not.toBeChecked();
  });

  it('only reports a disabled group while all switches inherit the lock', async () => {
    const onChange = jest.fn();
    const services = (customize: boolean) => (
      <SwitchGroup disabled name="extras" label="Services" onChange={onChange}>
        <Switch value="support" label="Support" />
        <Switch
          value="training"
          label="Training"
          {...(customize && { attributes: { input: { disabled: false } } })}
        />
      </SwitchGroup>
    );
    const { rerender } = render(services(false));
    const group = screen.getByRole('group', { name: 'Services' });
    expect(group).toHaveAttribute('aria-disabled', 'true');
    const training = screen.getByRole('switch', { name: 'Training' });
    expect(training).toBeDisabled();

    rerender(services(true));
    expect(group).not.toHaveAttribute('aria-disabled');
    expect(training).toBeEnabled();
    await userEvent.tab();
    expect(training).toHaveFocus();
    await userEvent.keyboard(' ');
    expect(onChange).toHaveBeenCalledWith(['training']);
    rerender(services(false));
    expect(group).toHaveAttribute('aria-disabled', 'true');
    expect(training).toBeChecked();
  });

  it('reports disabled switches with presentation defaults and conditional children', () => {
    render(
      <SwitchGroup label="Services">
        <>
          {false}
          <Switch value={1} label="Support" description="Premium" disabled={false} />
        </>
      </SwitchGroup>,
      {
        components: {
          SwitchGroup: { defaultProps: { disabled: true } },
          Switch: { defaultProps: { color: 'teal' } },
        },
      }
    );
    expect(screen.getByRole('switch', { name: 'Support' })).toBeDisabled();
    expect(screen.getByRole('group', { name: 'Services' })).toHaveAttribute(
      'aria-disabled',
      'true'
    );
  });

  it('leaves an interactive switch label available in a disabled group', () => {
    render(
      <SwitchGroup disabled name="extras" label="Services">
        <Switch value="support" label={<a href="#details">Support</a>} />
      </SwitchGroup>
    );
    expect(screen.getByRole('switch')).toBeDisabled();
    expect(screen.getByRole('link')).toHaveAttribute('href', '#details');
    expect(screen.getByRole('group')).not.toHaveAttribute('aria-disabled');
  });

  it('respects input overrides from the theme', () => {
    render(
      <SwitchGroup disabled name="extras" label="Services">
        <Switch value="support" label="Support" />
      </SwitchGroup>,
      { components: { Switch: { defaultProps: { attributes: { input: { disabled: false } } } } } }
    );
    expect(screen.getByRole('switch')).toBeEnabled();
    expect(screen.getByRole('group')).not.toHaveAttribute('aria-disabled');
  });

  it('disables all children and blocks onChange when disabled is set', async () => {
    const spy = jest.fn();
    render(<SwitchGroup {...defaultProps} disabled onChange={spy} />);
    const switches = screen.getAllByRole('switch');
    expect(switches.every((element) => (element as HTMLInputElement).disabled)).toBe(true);
    await userEvent.click(switches[0]);
    expect(spy).not.toHaveBeenCalled();
    expect(switches[0]).not.toBeChecked();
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
