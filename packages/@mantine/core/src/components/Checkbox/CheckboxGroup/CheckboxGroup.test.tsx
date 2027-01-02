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

  it('reports a disabled group of checkboxes and cards without changing the submitted value', async () => {
    const services = (disabled: boolean) => (
      <form aria-label="Order">
        <button type="button">Before</button>
        <CheckboxGroup
          name="extras"
          label="Services"
          defaultValue={['support']}
          disabled={disabled}
        >
          <Checkbox value="support" label="Support" />
          <Checkbox.Card value="training">
            <Checkbox.Indicator />
            Training
          </Checkbox.Card>
        </CheckboxGroup>
        <button type="button">After</button>
      </form>
    );
    const { rerender } = render(services(true));
    const group = screen.getByRole('group', { name: 'Services' });
    const form = screen.getByRole<HTMLFormElement>('form');
    expect(group).toHaveAttribute('aria-disabled', 'true');
    expect(new FormData(form).getAll('extras')).toEqual(['support']);
    await userEvent.tab();
    await userEvent.tab();
    expect(screen.getByRole('button', { name: 'After' })).toHaveFocus();

    rerender(services(false));
    expect(group).not.toHaveAttribute('aria-disabled');
    await userEvent.tab({ shift: true });
    expect(screen.getByRole('checkbox', { name: 'Training' })).toHaveFocus();
    await userEvent.keyboard(' ');
    expect(new FormData(form).getAll('extras')).toEqual(['support,training']);

    rerender(services(true));
    expect(group).toHaveAttribute('aria-disabled', 'true');
    expect(new FormData(form).getAll('extras')).toEqual(['support,training']);
  });

  it('reports disabled numeric options without a form name and preserves their descriptions', () => {
    render(
      <CheckboxGroup disabled label="Services" description="Unavailable" defaultValue={[1]}>
        <Checkbox id="support" value={1} label="Support" color="teal" size="xs" />
        <Checkbox.Card value="training" className="training">
          Training
        </Checkbox.Card>
      </CheckboxGroup>
    );
    const group = screen.getByRole('group', { name: 'Services' });
    expect(group).toHaveAttribute('aria-disabled', 'true');
    expect(group).toHaveAccessibleDescription('Unavailable');
    expect(screen.getByRole('checkbox', { name: 'Support' })).toBeChecked();
    expect(screen.getByRole('checkbox', { name: 'Training' })).toBeDisabled();
  });

  it('ignores empty branches but requires a disabled control inside the group', () => {
    const options = (show: boolean) => (
      <CheckboxGroup disabled name="extras" label="Services">
        {null}
        {show && <Checkbox value="support" label="Support" />}
      </CheckboxGroup>
    );
    const { rerender } = render(options(true));
    const group = screen.getByRole('group');
    expect(group).toHaveAttribute('aria-disabled', 'true');
    rerender(options(false));
    expect(group).not.toHaveAttribute('aria-disabled');
  });

  it('does not mark extra controls or lookalikes as disabled', () => {
    const Action = ({ label, value }: { label: string; value: string }) => (
      <button type="button" value={value}>
        {label}
      </button>
    );
    Action.displayName = Checkbox.displayName;
    const { rerender } = render(
      <CheckboxGroup disabled name="extras" label="Services">
        <Checkbox.Card value="support">Support</Checkbox.Card>
        <Action value="manage" label="Manage services" />
      </CheckboxGroup>
    );
    const group = screen.getByRole('group');
    expect(screen.getByRole('button')).toBeEnabled();
    expect(group).not.toHaveAttribute('aria-disabled');
    rerender(
      <CheckboxGroup disabled name="extras" label="Services">
        <Checkbox.Card value="support">Support</Checkbox.Card>
      </CheckboxGroup>
    );
    expect(group).toHaveAttribute('aria-disabled', 'true');
    rerender(
      <CheckboxGroup disabled name="extras" label="Services">
        <Checkbox value="support" label="Support" />
        <a href="#other">More services</a>
      </CheckboxGroup>
    );
    expect(group).not.toHaveAttribute('aria-disabled');
  });

  it('disables all children and blocks onChange when disabled prop is set', async () => {
    const spy = jest.fn();
    render(<CheckboxGroup {...defaultProps} disabled onChange={spy} />);
    const checkboxes = screen.getAllByRole('checkbox');
    expect(checkboxes.every((checkbox) => (checkbox as HTMLInputElement).disabled)).toBe(true);
    await userEvent.click(checkboxes[0]);
    expect(spy).not.toHaveBeenCalled();
    expect(checkboxes[0]).not.toBeChecked();
  });

  it('skips disabled group cards on Tab and prevents changes to the submitted value', async () => {
    const onChange = jest.fn();
    const onCardChange = jest.fn();
    const onCardClick = jest.fn();
    const { container } = render(
      <form>
        <CheckboxGroup name="extras" disabled defaultValue={['hosting']} onChange={onChange}>
          <Checkbox.Card value="hosting">Hosting</Checkbox.Card>
          <Checkbox.Card
            value="training"
            disabled={false}
            onClick={onCardClick}
            onChange={onCardChange}
          >
            Training
          </Checkbox.Card>
        </CheckboxGroup>
        <button type="button">After</button>
      </form>
    );

    const hosting = screen.getByRole('checkbox', { name: 'Hosting' });
    const training = screen.getByRole('checkbox', { name: 'Training' });
    const form = container.querySelector('form')!;
    const initialValues = new FormData(form).getAll('extras');

    await userEvent.tab();
    expect(screen.getByRole('button', { name: 'After' })).toHaveFocus();
    expect(hosting).toBeDisabled();
    expect(training).toBeDisabled();

    await userEvent.click(training);
    expect(onCardClick).not.toHaveBeenCalled();
    expect(onCardChange).not.toHaveBeenCalled();
    expect(onChange).not.toHaveBeenCalled();
    expect(hosting).toBeChecked();
    expect(training).not.toBeChecked();
    expect(new FormData(form).getAll('extras')).toEqual(initialValues);
  });

  it('skips unselected cards at the limit and lets users remove checked cards', async () => {
    const onChange = jest.fn();
    const onCardChange = jest.fn();
    render(
      <>
        <CheckboxGroup<number | string>
          defaultValue={[0]}
          maxSelectedValues={2}
          onChange={onChange}
        >
          <Checkbox value={0} label="Number zero" />
          <Checkbox.Card value="email">Email</Checkbox.Card>
          <Checkbox.Card value="0" disabled={false} onChange={onCardChange}>
            String zero
          </Checkbox.Card>
        </CheckboxGroup>
        <button type="button">After</button>
      </>
    );

    const email = screen.getByRole('checkbox', { name: 'Email' });
    const zero = screen.getByRole('checkbox', { name: 'String zero' });
    await userEvent.click(email);
    expect(onChange).toHaveBeenLastCalledWith([0, 'email']);
    expect(email).toBeChecked();
    expect(email).toBeEnabled();
    expect(zero).toBeDisabled();

    await userEvent.tab();
    expect(screen.getByRole('button', { name: 'After' })).toHaveFocus();
    await userEvent.click(zero);
    expect(onCardChange).not.toHaveBeenCalled();
    expect(onChange).toHaveBeenCalledTimes(1);

    await userEvent.click(email);
    expect(onChange).toHaveBeenLastCalledWith([0]);
    expect(email).not.toBeChecked();
    expect(zero).toBeEnabled();
    await userEvent.click(zero);
    expect(onChange).toHaveBeenLastCalledWith([0, '0']);
    expect(zero).toBeChecked();
    expect(email).toBeDisabled();
  });

  it('exposes read-only checkboxes and cards and keeps their selection on activation', async () => {
    const onChange = jest.fn();
    const onCheckboxChange = jest.fn();
    const onCardChange = jest.fn();
    const onClick = jest.fn();
    const children = (
      <>
        <Checkbox value="hosting" label="Hosting" onChange={onCheckboxChange} />
        <Checkbox.Card value="training" onChange={onCardChange} onClick={onClick}>
          Training
        </Checkbox.Card>
      </>
    );
    const { rerender } = render(
      <CheckboxGroup readOnly defaultValue={['hosting']} onChange={onChange}>
        {children}
      </CheckboxGroup>
    );

    const hosting = screen.getByRole('checkbox', { name: 'Hosting' });
    const training = screen.getByRole('checkbox', { name: 'Training' });
    expect(hosting).toBeChecked();
    expect(training).not.toBeChecked();

    await userEvent.tab();
    expect(hosting).toHaveFocus();
    expect(hosting).toHaveAttribute('aria-readonly', 'true');
    await userEvent.keyboard('[Space]');
    expect(hosting).toBeChecked();

    await userEvent.tab();
    expect(training).toHaveFocus();
    expect(training).toHaveAttribute('aria-readonly', 'true');
    await userEvent.keyboard('[Space]');
    expect(training).not.toBeChecked();
    expect(onChange).not.toHaveBeenCalled();
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(onCardChange).not.toHaveBeenCalled();
    expect(onCheckboxChange).not.toHaveBeenCalled();

    rerender(
      <CheckboxGroup defaultValue={['hosting']} onChange={onChange}>
        {children}
      </CheckboxGroup>
    );
    expect(hosting).not.toHaveAttribute('aria-readonly');
    expect(training).not.toHaveAttribute('aria-readonly');
    await userEvent.click(training);
    expect(onChange).toHaveBeenCalledWith(['hosting', 'training']);
    expect(onCardChange).toHaveBeenCalledWith(true);
    await userEvent.click(hosting);
    expect(onCheckboxChange).toHaveBeenCalledTimes(1);
  });

  it('derives Checkbox.Card aria-checked from group value and calls group onChange on click', async () => {
    const spy = jest.fn();
    render(
      <CheckboxGroup value={['a']} onChange={spy}>
        <Checkbox.Card value="a">A</Checkbox.Card>
        <Checkbox.Card value="b">B</Checkbox.Card>
      </CheckboxGroup>
    );
    const cards = screen.getAllByRole('checkbox');
    expect(cards[0]).toHaveAttribute('aria-checked', 'true');
    expect(cards[1]).toHaveAttribute('aria-checked', 'false');

    await userEvent.click(cards[1]);
    expect(spy).toHaveBeenLastCalledWith(['a', 'b']);

    await userEvent.click(cards[0]);
    expect(spy).toHaveBeenLastCalledWith([]);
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
