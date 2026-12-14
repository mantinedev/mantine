import { act } from '@testing-library/react';
import { Input, NativeSelect, Radio } from '@mantine/core';
import { render, screen, userEvent } from '@mantine-tests/core';
import { UseFieldReturnType, useField } from '../../use-field';
import { useForm } from '../../use-form';

it('updates a bound Input checkbox without changing its submission value', async () => {
  function Demo() {
    const form = useForm({ initialValues: { accepted: false } });
    return (
      <Input
        type="checkbox"
        value="yes"
        {...form.getInputProps('accepted', { type: 'checkbox' })}
      />
    );
  }

  render(<Demo />);
  const input = screen.getByRole('checkbox');
  await userEvent.click(input);
  expect(input).toBeChecked();
  expect(input).toHaveAttribute('value', 'yes');
  await userEvent.click(input);
  expect(input).not.toBeChecked();
});

it('preserves option values on bound Input radios', async () => {
  function Demo() {
    const form = useForm({ initialValues: { choice: 'first' } });
    return (
      <>
        {['first', 'second'].map((value) => (
          <Input
            key={value}
            type="radio"
            name="choice"
            aria-label={value}
            {...form.getInputProps('choice', { type: 'radio', value })}
          />
        ))}
      </>
    );
  }

  render(<Demo />);
  const second = screen.getByRole('radio', { name: 'second' });
  await userEvent.click(second);
  expect(second).toBeChecked();
  expect(second).toHaveAttribute('value', 'second');
  expect(screen.getByRole('radio', { name: 'first' })).not.toBeChecked();
});

it('writes all selected NativeSelect options and an empty array when none remain', async () => {
  let read!: () => string[];
  function Demo() {
    const form = useForm({ initialValues: { values: ['a'] } });
    read = () => form.getValues().values;
    return <NativeSelect multiple data={['a', 'b']} {...form.getInputProps('values')} />;
  }

  render(<Demo />);
  const select = screen.getByRole('listbox');
  await userEvent.selectOptions(select, 'b');
  expect(select).toHaveValue(['a', 'b']);
  expect(read()).toStrictEqual(['a', 'b']);
  await userEvent.deselectOptions(select, ['a', 'b']);
  expect(select).toHaveValue([]);
  expect(read()).toStrictEqual([]);
});

it('writes the configured radio option on native change and respects direct value changes', async () => {
  let change!: (value: number) => void;
  let read!: () => number;
  function Demo() {
    const form = useForm({ initialValues: { choice: 1 } });
    const props = form.getInputProps('choice', { type: 'radio', value: 0 });
    change = props.onChange;
    read = () => form.getValues().choice;
    return <Radio {...props} />;
  }

  render(<Demo />);
  await userEvent.click(screen.getByRole('radio'));
  expect(read()).toBe(0);
  expect(screen.getByRole('radio')).toBeChecked();
  act(() => change(2));
  expect(read()).toBe(2);
  expect(screen.getByRole('radio')).not.toBeChecked();
});

it('preserves numeric radio values for standalone useField', async () => {
  let field!: UseFieldReturnType<number, 'radio'>;
  function Demo() {
    field = useField({ type: 'radio', initialValue: 1 });
    return <Radio {...field.getInputProps({ value: 0 })} />;
  }

  render(<Demo />);
  await userEvent.click(screen.getByRole('radio'));
  expect(field.getValue()).toBe(0);
  expect(screen.getByRole('radio')).toBeChecked();
  act(() => field.getInputProps({ value: 0 }).onChange(1));
  expect(field.getValue()).toBe(1);
});

it('focuses the next available radio bound to the same path while getInputNode returns the first', async () => {
  let getFirstNode!: () => Element | null;
  function Demo() {
    const form = useForm({ initialValues: { choice: '', other: '' } });
    getFirstNode = () => form.getInputNode('choice');
    return (
      <>
        <Radio
          label="Disabled"
          disabled
          {...form.getInputProps('choice', { type: 'radio', value: 'a' })}
        />
        <Input aria-label="Other" {...form.getInputProps('other')} />
        <Radio label="Enabled" {...form.getInputProps('choice', { type: 'radio', value: 'b' })} />
        <button type="button" onClick={() => form.focusInput('choice')}>
          Focus
        </button>
      </>
    );
  }

  render(<Demo />);
  expect(getFirstNode()).toBe(screen.getByLabelText('Disabled'));
  await userEvent.click(screen.getByRole('button', { name: 'Focus' }));
  expect(screen.getByLabelText('Enabled')).toHaveFocus();
});

it('does not move focus to another unnamed form when the first matching input is disabled', async () => {
  function Demo() {
    const first = useForm({ initialValues: { email: '' } });
    const second = useForm({ initialValues: { email: '' } });
    return (
      <>
        <form>
          <input disabled aria-label="First email" {...first.getInputProps('email')} />
          <button type="button" onClick={() => first.focusInput('email')}>
            Save
          </button>
        </form>
        <form>
          <input aria-label="Second email" {...second.getInputProps('email')} />
        </form>
      </>
    );
  }

  render(<Demo />);
  const save = screen.getByRole('button', { name: 'Save' });
  await userEvent.click(save);
  expect(save).toHaveFocus();
});

it('skips radios owned by another form or native group when focusing a bound option', async () => {
  function Demo() {
    const first = useForm({ initialValues: { choice: '' } });
    const second = useForm({ initialValues: { choice: '' } });
    return (
      <>
        <form id="first">
          <Radio
            name="plan"
            label="Unavailable"
            disabled
            {...first.getInputProps('choice', { type: 'radio', value: 'a' })}
          />
          <button type="button" onClick={() => first.focusInput('choice')}>
            Focus plan
          </button>
        </form>
        <form>
          <Radio
            name="plan"
            label="Unrelated form"
            {...second.getInputProps('choice', { type: 'radio', value: 'b' })}
          />
        </form>
        <Radio
          form="first"
          name="other"
          label="Unrelated group"
          {...first.getInputProps('choice', { type: 'radio', value: 'c' })}
        />
        <Radio
          form="first"
          name="plan"
          label="Available"
          {...first.getInputProps('choice', { type: 'radio', value: 'd' })}
        />
      </>
    );
  }

  render(<Demo />);
  await userEvent.click(screen.getByRole('button', { name: 'Focus plan' }));
  expect(screen.getByLabelText('Available')).toHaveFocus();
});
